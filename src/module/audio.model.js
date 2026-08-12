import mongoose from "mongoose";

const audioSchema = new mongoose.Schema({
  audio: {
    type: String,
  },
  audioFileName: {
    type: String,
  },
});

const audioModel = mongoose.model("audioTable", audioSchema);

export default audioModel;
