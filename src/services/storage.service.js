// Use named import for the new SDK package
import { ImageKit } from "@imagekit/nodejs";

const imagekitHai = new ImageKit({
  privateKey: "private_BNXYJAz9zEmja3mx7tCgOaPf/MQ=",
});

export async function uploadbuffer(buffer) {
  const result = await imagekitHai.files.upload({
    file: buffer.toString("base64"),
    fileName: "sampleFile.mp3",
  });
  return result;
}
