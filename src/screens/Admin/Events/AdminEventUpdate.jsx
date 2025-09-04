import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Image,
  ScrollView,
  ToastAndroid,
  ActivityIndicator,
  SafeAreaView,
  Keyboard,  // Import ToastAndroid
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "react-native-image-picker";
import RNFS from "react-native-fs"; // Import RNFS for file handling
import { useNavigation, useRoute } from "@react-navigation/native";
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import api from "../../../apiClient";
const AdminEventUpdate = () => {
    const route=useRoute()
const {eventData,eventImage}=route.params;


  
    const [title, setTitle] = useState(eventData?.title || "");
    const [description, setDescription] = useState(eventData?.description || "");
    const [startDate, setStartDate] = useState(
      eventData?.start_date ? new Date(eventData.start_date) : null
    );
    const [endDate, setEndDate] = useState(
      eventData?.end_date ? new Date(eventData.end_date) : null
    );
    const [time, setTime] = useState(eventData?.time || "");
    const [location, setLocation] = useState(eventData?.location || "");
    const [registrationLink, setRegistrationLink] = useState(eventData?.registration_link || "");
    const [fileKey, setFileKey] = useState(eventData?.fileKey || "");
    const [imageUri, setImageUri] = useState(eventImage || null);
  const [loading, setLoading] = useState(false);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false)


  const handleImageUpload = () => {
    ImagePicker.launchImageLibrary(
      { mediaType: "photo", includeBase64: false },
      (response) => {
        if (response.didCancel || !response.assets || response.assets.length === 0) {
          ToastAndroid.show("No image selected!", ToastAndroid.SHORT);
          return;
        }
  
        const file = response.assets[0];
  
        if (!file.uri || !file.type) {
          ToastAndroid.show("Invalid file selected!", ToastAndroid.SHORT);
          return;
        }

        setImageUri(file.uri);
      }
    );
  };
  
  
  const handleRemoveImage = async () => {
    if (!fileKey) {
      setImageUri(null);
      ToastAndroid.show("No image to remove!", ToastAndroid.SHORT);
      return;
    }
  
    try {
      const deleteResponse = await api.post("/deleteFileFromS3", {
        command: "deleteFileFromS3",
        key: fileKey,
      });
  
      const deleteResult = deleteResponse.data;
  
      if (deleteResult.statusCode === 200) {
        setImageUri(null);
        setFileKey(null); // Clear fileKey so it’s not submitted again
        ToastAndroid.show("Image removed successfully!", ToastAndroid.SHORT);
      } else {
     
        ToastAndroid.show("Failed to remove image!", ToastAndroid.SHORT);
      }
    } catch (error) {
      console.error("Error deleting image:", error);
      ToastAndroid.show("Error removing image!", ToastAndroid.SHORT);
    }
  };
  
  
  // Convert URI to Blob
  async function uriToBlob(uri) {
    const response = await fetch(uri);
    const blob = await response.blob();
    return blob;
  }

  const handleUploadFile = async (file) => {
    if (!file) {
      ToastAndroid.show("No file selected.", ToastAndroid.SHORT);
      return null;
    }
  
    try {
      setLoading(true);
  
      // Get file size
      const fileStat = await RNFS.stat(file.uri);
      const fileSize = fileStat.size;
  
      // Determine file type if missing
      let fileType = file.type || "image/jpeg"; // Default to image/jpeg
      if (file.uri.endsWith(".png")) fileType = "image/png";
      if (file.uri.endsWith(".jpg") || file.uri.endsWith(".jpeg")) fileType = "image/jpeg";
  

  
      // Get upload URL from API
      const res = await api.post("/uploadFileToS3", {
        command: "uploadFileToS3",
        headers: {
          "Content-Type": fileType,
          "Content-Length": fileSize,
        },
      });
      
      
  
      const data =res.data;
      if (data.status === "success") {
        const uploadUrl = data.url;
        const fileKey = data.fileKey;
  
        // Convert file to Blob
        const fileBlob = await uriToBlob(file.uri);
  
        // Upload to S3
        const uploadRes = await fetch(uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": fileType },
          body: fileBlob,
        });
  
        if (uploadRes.status === 200) {

          return fileKey;
        } else {
          throw new Error("Failed to upload file to S3");
        }
      } else {
        throw new Error(data.errorMessage || "Failed to get upload URL");
      }
    } catch (error) {
      // console.error("Upload error:", error);
      ToastAndroid.show("Error uploading file!", ToastAndroid.SHORT);
      return null;
    } finally {
      setLoading(false);
    }
  };
  
const navigation=useNavigation()
  // Handle Event Creation
  const handleCreateEvent = async () => {
    if (!title || !description || !startDate || !time || !location || !registrationLink || !imageUri) {
      ToastAndroid.show("All fields are required except End Date!", ToastAndroid.LONG);
      return;
    }
  
    let uploadedFileKey = fileKey; // Initialize with existing fileKey
  
    if (imageUri && imageUri !== eventImage) { // Upload only if new image is selected
      uploadedFileKey = await handleUploadFile({ uri: imageUri });
      if (!uploadedFileKey) {
        ToastAndroid.show("Image upload failed!", ToastAndroid.SHORT);
        return;
      }
      setFileKey(uploadedFileKey); // Update state with new fileKey
    }
  

    const requestBody = {
      command: "updateEvent",
      user_id: "BME_BHARAT_@12345",
      title,
      event_id:eventData.event_id,
      description,
      start_date: startDate.toISOString().split("T")[0],
      end_date: endDate ? endDate.toISOString().split("T")[0] : null,
      time,
      location,
      registration_link: registrationLink,
      fileKey: uploadedFileKey, // Ensure correct fileKey is passed
    };
  

    try {
      const response = await api.post("/updateEvent", requestBody);
    
      const data = response.data;

    
      if (data.status === "success") {
        navigation.goBack();
        ToastAndroid.show("Event successfully updated", ToastAndroid.SHORT);
      } else {
        
        Alert.alert("Update Failed", data.message || "Please try again.");
      }
    } catch (error) {
      console.error("Event update error:", error);
      Alert.alert("Error", "Something went wrong!");
    }
    
  };
  
  return (
    <SafeAreaView  style={styles.maincontainer}>
       <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Icon name="arrow-left" size={24} color="#075cab" />
            </TouchableOpacity>
   <ScrollView contentContainerStyle={styles.container}  showsVerticalScrollIndicator={false} onScrollBeginDrag={()=>Keyboard.dismiss()}>
         
      <Text style={styles.title}>Update Event</Text>
      <View style={styles.formGroup}>
        <Text style={styles.label}>Title :</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} />
      </View>
      <View style={styles.formGroup}>
        <Text style={styles.label}>Description :</Text>
        <TextInput style={styles.input} value={description} onChangeText={setDescription} multiline />
      </View>
      <View style={styles.formGroup}>
      <Text style={styles.label}>Start Date:</Text>
<TouchableOpacity onPress={() => setShowStartPicker(true)}>
  <Text style={styles.dateInput}>
    {startDate ? startDate.toDateString() : "Select Start Date"}
  </Text>
</TouchableOpacity>
{showStartPicker && (
  <DateTimePicker
    value={startDate || new Date()} // Use new Date() only if startDate is null
    mode="date"
    display="default"
    onChange={(event, date) => {
      setShowStartPicker(false);
      if (date) setStartDate(date);
    }}
  />
)}
      </View>

      <Text style={styles.label}>End Date:</Text>
<TouchableOpacity onPress={() => setShowEndPicker(true)}>
  <Text style={styles.dateInput}>
    {endDate ? endDate.toDateString() : "Select End Date"}
  </Text>
</TouchableOpacity>
{showEndPicker && (
  <DateTimePicker
    value={endDate || new Date()} // Use new Date() only if endDate is null
    mode="date"
    display="default"
    onChange={(event, date) => {
      setShowEndPicker(false);
      if (date) setEndDate(date);
    }}
  />
)}
      <View style={styles.formGroup}>
        <Text style={styles.label}>Time :</Text>
        <TextInput style={styles.input} value={time} onChangeText={setTime} />
      </View>
      <View style={styles.formGroup}>
        <Text style={styles.label}>Location :</Text>
        <TextInput style={styles.input} value={location} onChangeText={setLocation} />
      </View>
      <View style={styles.formGroup}>
        <Text style={styles.label}>Registration Link :</Text>
        <TextInput style={styles.input} value={registrationLink} onChangeText={setRegistrationLink} />
      </View>
      <View style={styles.formGroup}>
  <Text style={styles.label}>Upload Image :</Text>
  <TouchableOpacity style={styles.uploadBtn} onPress={handleImageUpload}>
    <Text style={styles.uploadText}>Add Image</Text>
  </TouchableOpacity>
  {imageUri && (

  <View style={styles.imagePreviewContainer}>
    <Image source={{ uri: imageUri  }} style={styles.previewImage} />
    <TouchableOpacity onPress={handleRemoveImage} style={styles.removeBtn}>
      <Text style={styles.removeText}>Remove</Text>
    </TouchableOpacity>
  </View>
)}

</View>
      <TouchableOpacity style={styles.submitBtn} onPress={handleCreateEvent} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Update Event</Text>}
      </TouchableOpacity>
    </ScrollView>

    </SafeAreaView>
 
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 10,
    backgroundColor: "#f8f9fa",
  },
  maincontainer:{
 
    flex:1,
    backgroundColor: "#f8f9fa",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,

    color:"#075cab"
  },
  formGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: "400",
    marginBottom: 5,
    color:"black"
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#fff",
    color:"black"
  },
  backButton:{
padding:10
  },
  dateInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#fff",
    textAlign: "center",
    color: "#333",
  },
  uploadBtn: {
  
    padding: 15,
    borderRadius: 8,
    alignItems: "flex-start",
    justifyContent: "flex-start",
    alignSelf: "flex-start",  // Centers the button horizontally
    marginTop: 20,
 // Adds space on left and right
  
    minWidth: 150,  // Ensures the button doesn't get too small
    maxWidth: 300,  // Ensures the button doesn't get too wide
  },
  uploadText: {
    color: "#075cab",
    fontSize: 15,
    fontWeight: "500",
  },
  imagePreview: {
    width: "100%",
    height: 200,
    marginTop: 10,
    borderRadius: 8,
  },
submitBtn: {
  backgroundColor: "white",
  padding: 15,
  borderRadius: 8,
  alignItems: "center",
  justifyContent: "center",
  alignSelf: "center",  // Centers the button horizontally
  marginTop: 20,
  marginHorizontal: 20,  // Adds space on left and right
  borderWidth: 0.5,  // Border thickness
  borderColor: "#075cab",  // Border color
  minWidth: 150,  // Ensures the button doesn't get too small
  maxWidth: 300,  // Ensures the button doesn't get too wide
},
imagePreviewContainer: {
    marginTop: 10,
    alignItems: "center",
  },
  previewImage: {
    width: "100%",
    height: 150,
    borderRadius: 10,
    marginTop: 10,
  },
  removeBtn: {
    marginTop: 5,
    backgroundColor: "red",
    padding: 8,
    borderRadius: 5,
  },
  removeText: {
    color: "white",
    fontWeight: "bold",
  },
  submitText: {
    color: "#075cab",
    fontSize: 15,
    fontWeight: "500",
  },
});

export default AdminEventUpdate

