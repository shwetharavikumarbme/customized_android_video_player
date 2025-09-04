import React, { forwardRef, useMemo } from 'react';
import { View, Text, TouchableOpacity, Dimensions, StyleSheet } from 'react-native';
import ActionSheet from 'react-native-actions-sheet';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../screens/ThemeContext';

const { height } = Dimensions.get('window');

const getStyles = (isDark) => StyleSheet.create({
  container: {
    backgroundColor: isDark ? '#121212' : '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 16,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    minHeight: height * 0.36,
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
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: isDark ? '#1e1e1e' : '#f8f8f8',
  },
  optionText: {
    color: isDark ? '#fff' : '#333',
    fontSize: 16,
    marginLeft: 16,
    flex: 1,
  },
  removeOption: {
    color: '#ff4d4d',
  },
  cancelOption: {
    marginTop: 8,
    backgroundColor: isDark ? '#2a2a2a' : '#f0f0f0',
  },
  icon: {
    color: isDark ? '#7dafff' : '#075cab',
  },
  disabledOption: {
    opacity: 0.6,
  },
  disabledText: {
    color: isDark ? '#aaa' : '#888',
  },
});

const MediaPickerSheet = forwardRef(({
  type = 'image', // 'image', 'video', or 'pdf'
  hasFile = false,
  maxReached = false,
  onSelect,
  onCamera,
  onRemove,
  onCancel,
}, ref) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const getOptionIcon = () => {
    switch (type) {
      case 'video': return 'video';
      case 'pdf': return 'file-pdf-box';
      default: return 'image';
    }
  };

  const getActionText = () => {
    switch (type) {
      case 'video': return 'Select Video';
      case 'pdf': return 'Choose Document';
      default: return 'Choose Image';
    }
  };

  const getCameraText = () => {
    switch (type) {
      case 'video': return 'Record Video';
      default: return 'Take Photo';
    }
  };

  const isImageOrVideo = type === 'image' || type === 'video';

  return (
    <ActionSheet
      ref={ref}
      containerStyle={styles.container}
      gestureEnabled={true}
      onClose={onCancel}
      defaultOverlayOpacity={0.7}
      overlayColor={isDark ? 'rgba(0, 0, 0, 0.85)' : 'rgba(0, 0, 0, 0.5)'}
      indicatorColor={isDark ? '#444' : '#ddd'}
      closeOnTouchBackdrop={true}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.headerText}>
            {type === 'pdf' ? 'Document Options' : `${type.charAt(0).toUpperCase() + type.slice(1)} Options`}
          </Text>
        </View>

        {isImageOrVideo && (
          <TouchableOpacity 
            onPress={() => {
              onCamera?.();
              ref.current?.hide();
            }}
            style={[styles.option, maxReached && styles.disabledOption]}
            activeOpacity={0.7}
            disabled={maxReached}
          >
            <Icon 
              name="camera" 
              size={24} 
              color={maxReached ? (isDark ? '#666' : '#999') : styles.icon.color} 
            />
            <Text style={[styles.optionText, maxReached && styles.disabledText]}>
              {getCameraText()}
            </Text>
          </TouchableOpacity>
        )}

        {(type !== 'pdf' || !hasFile) && (
          <TouchableOpacity 
            onPress={() => {
              onSelect?.();
              ref.current?.hide();
            }}
            style={[styles.option, maxReached && styles.disabledOption]}
            activeOpacity={0.7}
            disabled={maxReached}
          >
            <Icon 
              name={getOptionIcon()} 
              size={24} 
              color={maxReached ? (isDark ? '#666' : '#999') : styles.icon.color} 
            />
            <Text style={[styles.optionText, maxReached && styles.disabledText]}>
              {getActionText()}
            </Text>
          </TouchableOpacity>
        )}

        {!isImageOrVideo && hasFile && (
          <TouchableOpacity 
            onPress={() => {
              onRemove?.();
              ref.current?.hide();
            }} 
            style={[styles.option, { backgroundColor: isDark ? '#2a1a1a' : '#ffeeee' }]}
            activeOpacity={0.7}
          >
            <Icon 
              name="trash-can-outline" 
              size={24} 
              color="#ff4d4d" 
            />
            <Text style={[styles.optionText, styles.removeOption]}>
              Remove {type === 'pdf' ? 'Document' : type}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity 
          onPress={() => {
            onCancel?.();
            ref.current?.hide();
          }} 
          style={[styles.option, styles.cancelOption]}
          activeOpacity={0.7}
        >
          <Icon 
            name="close" 
            size={24} 
            color={isDark ? '#999' : '#666'} 
          />
          <Text style={[styles.optionText, { color: isDark ? '#999' : '#666' }]}>
            Cancel
          </Text>
        </TouchableOpacity>
      </View>
    </ActionSheet>
  );
});

export default MediaPickerSheet;