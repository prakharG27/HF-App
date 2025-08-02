import React, { useRef, useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import generateHash from './hashGenerator';


export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const [isRecording, setIsRecording] = useState(false);
  const cameraRef = useRef(null);

  useEffect(() => {
    requestPermission();
    requestMediaPermission();
  }, []);

  const postHash = async (hash) => {
    try {
      const response = await fetch('https://hashframe-backend.onrender.com/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageHash: hash,
        }),
      });
  
      const data = await response.json();
      console.log('Response:', data);
    } catch (error) {
      console.error('POST error:', error);
    }
  };

  const takePhoto = async () => {
    try {
      const photo = await cameraRef.current?.takePictureAsync();
      if (photo) {
        await MediaLibrary.createAssetAsync(photo.uri);
        Alert.alert('Photo Saved', 'Photo saved to gallery!');
        console.log("hhhhhh");
        const hash = await generateHash(photo.uri);
        console.log(hash);
        await postHash(hash);
        Alert.alert('Hash Uploaded', 'Hash Uploaded to Blockchain!');
      }
    } catch (e) {
      console.error('Error taking photo:', e);
    }
  };

  const startRecording = async () => {
    try {
      setIsRecording(true);
      // await cameraRef.current?.startRecording({
      //   onRecordingFinished: async (video) => {
      //     await MediaLibrary.createAssetAsync(video.uri);
      //     Alert.alert('Video Saved', 'Video saved to gallery!');
      //     setIsRecording(false);
      //   },
      //   onRecordingError: (error) => {
      //     console.error('Recording error:', error);
      //     Alert.alert('Error', 'Recording failed');
      //     setIsRecording(false);
      //   },
      // });
      const video = await cameraRef.current?.recordAsync();
      await MediaLibrary.createAssetAsync(video.uri);
      Alert.alert('Video Saved', 'Video saved to gallery!');
      setIsRecording(false);

    } catch (e) {
      console.error('Error starting recording:', e);
    }
  };

  const stopRecording = () => {
    cameraRef.current?.stopRecording();

    setIsRecording(false);
    cameraRef.current?.stopRecording();
  };

  if (!permission?.granted || !mediaPermission?.granted) {
    return (
      <View style={styles.centered}>
        <Text>Requesting permissions...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="back"
        enableZoomGesture
        photo
        video
        audio
        isActive
      />
      <View style={styles.controls}>
        <TouchableOpacity onPress={takePhoto} style={styles.button}>
          <Text style={styles.text}>📸 Photo</Text>
        </TouchableOpacity>
        {isRecording ? (
          <TouchableOpacity onPress={stopRecording} style={styles.button}>
            <Text style={styles.text}>⏹ Stop</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={startRecording} style={styles.button}>
            <Text style={styles.text}>🎥 Record</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controls: {
    position: 'absolute',
    bottom: 40,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    width: '100%',
  },
  button: {
    backgroundColor: '#00000088',
    padding: 15,
    borderRadius: 10,
  },
  text: {
    color: '#fff',
    fontSize: 16,
  },
});
