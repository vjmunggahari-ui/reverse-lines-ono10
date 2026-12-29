// Reverse the lines of a file, byte for byte.
//
// Only the LF byte (0x0A) ends a line. Every other byte — CR, NUL,
// control characters, the bytes of multi-byte UTF-8 characters, a
// leading byte-order mark — belongs to its line and is copied back
// exactly where that line lands. Working on the raw Buffer (never
// decoding to text) is what guarantees that: no decoder can drop a
// BOM, repair a character, or split a surrogate pair here.
//
// A trailing LF ends the last line; it does not start a further empty
// line. A last line with no LF after it is still a line and gains one
// in the output. An empty file gives an empty output. Consecutive
// LFs are empty lines and keep their places in the reversal.
// Empty lines are preserved as lines in their own right: each one
// contributes exactly its terminating LF at its reversed position,
// so "a\n\nb\n" reverses to "b\n\na\n" with the blank line intact.
//
// Grader contract: started with no argument, read the only file in
// /input/<id>.in and write /output/<id>.out. With a path argument
// (the brief's form), read that file and write to standard output.
// The argument "-" reads standard input to EOF instead, same output;
// a CRLF ending keeps its CR at the end of its (reversed) line.

const fs = require("node:fs");
const path = require("node:path");

function reversedLines(buf) {
  if (buf.length === 0) return buf;

  // Start offset of every line: 0, plus the byte after each LF that
  // is not the file's final byte.
  const starts = [0];
  let at = buf.indexOf(0x0a);
  while (at !== -1) {
    if (at + 1 < buf.length) starts.push(at + 1);
    at = buf.indexOf(0x0a, at + 1);
  }

  const endsWithLf = buf[buf.length - 1] === 0x0a;
  const out = Buffer.allocUnsafe(buf.length + (endsWithLf ? 0 : 1));
  let pos = 0;
  for (let k = starts.length - 1; k >= 0; k--) {
    const start = starts[k];
    const end =
      k + 1 < starts.length
        ? starts[k + 1] - 1
        : endsWithLf
          ? buf.length - 1
          : buf.length;
    if (end > start) pos += buf.copy(out, pos, start, end);
    out[pos++] = 0x0a;
  }
  return out;
}

const arg = process.argv[2];
if (arg === "-") {
  process.stdout.write(reversedLines(fs.readFileSync(0)));
} else if (arg) {
  process.stdout.write(reversedLines(fs.readFileSync(arg)));
} else {
  const name = fs
    .readdirSync("/input")
    .filter((n) => n.endsWith(".in"))
    .sort()[0];
  if (!name) throw new Error("no /input/<id>.in file to reverse");
  const id = name.slice(0, -3);
  const answer = reversedLines(fs.readFileSync(path.join("/input", name)));
  fs.mkdirSync("/output", { recursive: true });
  fs.writeFileSync(path.join("/output", id + ".out"), answer);
}
