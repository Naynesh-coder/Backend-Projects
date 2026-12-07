const ImageKit = require("imagekit");
require("dotenv").config();

const storageInstance = new ImageKit({
    urlEndpoint: process.env.IK_URI,
    publicKey: process.env.IK_PUBLIC_KEY,
    privateKey: process.env.IK_PRIVATE_KEY,
});

const sendFiles = async (file, fileName) => {
    const obj = {
        file: file,
        fileName: fileName,
        folder: 'mininsta' // lowercase 'folder'
    };
    return await storageInstance.upload(obj);
};

module.exports = { storageInstance, sendFiles };