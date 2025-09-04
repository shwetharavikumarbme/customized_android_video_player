import React, { forwardRef, useMemo } from 'react';
import { View, Text, TouchableOpacity, Dimensions, StyleSheet } from 'react-native';
import ActionSheet from 'react-native-actions-sheet';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../screens/ThemeContext';

const { height } = Dimensions.get('window');

const getStyles = (isDark) =>
  StyleSheet.create({
    container: {
      backgroundColor: isDark ? '#121212' : '#fff',
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingBottom: 16,
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: 8,
      minHeight: height * 0.32,
    },
    header: {
      alignItems: 'center',
      paddingVertical: 16,
      marginBottom: 8,
    },
    headerText: {
      color: isDark ? '#e1e1e1' : '#333',
      fontSize: 18,
      fontWeight: '600',
      fontFamily: 'Inter-SemiBold',
    },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 16,
      paddingHorizontal: 8,
      borderRadius: 12,
      marginBottom: 8,
      backgroundColor: isDark ? '#1e1e1e' : '#f8f8f8',
    },
    optionText: {
      color: isDark ? '#fff' : '#333',
      fontSize: 16,
      marginLeft: 16,
      fontFamily: 'Inter-Medium',
    },
    removeOption: {
      color: '#ff4d4d',
    },
    cancelOption: {
      marginTop: 8,
      backgroundColor: isDark ? '#2a2a2a' : '#f0f0f0',
    },
    iconContainer: {
      width: 24,
      height: 24,
      justifyContent: 'center',
      alignItems: 'center',
      marginLeft: 8,
    },
  });

const ImagePickerSheet = forwardRef(
  ({ fileKey, onGallery, onCamera, onDocument, onRemove, onCancel ,allowVideo = true }, ref) => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const styles = useMemo(() => getStyles(isDark), [isDark]);

    return (
      <ActionSheet
        ref={ref}
        containerStyle={styles.container}
        gestureEnabled
        onClose={onCancel}
        defaultOverlayOpacity={0.7}
        overlayColor={isDark ? 'rgba(0, 0, 0, 0.85)' : 'rgba(0, 0, 0, 0.5)'}
        indicatorColor={isDark ? '#444' : '#ddd'}
        closeOnTouchBackdrop
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.headerText}>Media Options</Text>
          </View>

          {!fileKey ? (
            <>
              <TouchableOpacity
                onPress={() => {
                  onCamera('photo');
                  onCancel();
                }}
                style={styles.option}
              >
                <View style={styles.iconContainer}>
                  <Icon name="camera" size={22} color={isDark ? '#7dafff' : '#075cab'} />
                </View>
                <Text style={styles.optionText}>Take Photo</Text>
              </TouchableOpacity>
              {allowVideo && (
  <TouchableOpacity
    onPress={() => {
      onCamera('video');
      onCancel();
    }}
    style={styles.option}
  >
    <View style={styles.iconContainer}>
      <Icon name="video" size={22} color={isDark ? '#7dafff' : '#075cab'} />
    </View>
    <Text style={styles.optionText}>Record Video</Text>
  </TouchableOpacity>
)}

              <TouchableOpacity
                onPress={() => {
                  onGallery();
                  onCancel();
                }}
                style={styles.option}
              >
                <View style={styles.iconContainer}>
                  <Icon name="image-multiple" size={22} color={isDark ? '#fff' : '#075cab'} />
                </View>
                <Text style={styles.optionText}>Choose from Gallery</Text>
              </TouchableOpacity>

              {onDocument && (
                <TouchableOpacity
                  onPress={() => {
                    onDocument();
                    onCancel();
                  }}
                  style={styles.option}
                >
                  <View style={styles.iconContainer}>
                    <Icon name="file-document" size={22} color={isDark ? '#7dafff' : '#075cab'} />
                  </View>
                  <Text style={styles.optionText}>Upload Document</Text>
                </TouchableOpacity>
              )}
            </>
          ) : (
            <TouchableOpacity
              onPress={onRemove}
              style={[
                styles.option,
                { backgroundColor: isDark ? '#2a1a1a' : '#ffeeee' },
              ]}
            >
              <View style={styles.iconContainer}>
                <Icon name="trash-can-outline" size={22} color="#ff4d4d" />
              </View>
              <Text style={[styles.optionText, styles.removeOption]}>Remove</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity onPress={onCancel} style={[styles.option, styles.cancelOption]}>
            <View style={styles.iconContainer}>
              <Icon name="close" size={22} color={isDark ? '#999' : '#666'} />
            </View>
            <Text style={[styles.optionText, { color: isDark ? '#999' : '#666' }]}>
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </ActionSheet>
    );
  }
);

export default ImagePickerSheet;
