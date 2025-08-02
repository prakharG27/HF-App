import * as FileSystem from 'expo-file-system';
import * as Crypto from 'expo-crypto';

const generateHash = async (uri) => {
  try {
    // Read file as base64 string
    const fileData = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Hash it
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      fileData
    );

    console.log('SHA-256 Hash:', hash);
    return hash;
  } catch (error) {
    console.error('Hashing error:', error);
  }
};

export default generateHash;