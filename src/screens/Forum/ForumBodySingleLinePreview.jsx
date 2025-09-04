import React, { useMemo } from 'react';
import { View, Text, Linking, ToastAndroid, StyleSheet } from 'react-native';

const handleUrlPress = (url) => {
  if (!url.startsWith('http')) url = `http://${url}`;
  Linking.openURL(url).catch(() => {
    ToastAndroid.show('Unable to open link.', ToastAndroid.SHORT);
  });
};

const cleanHtml = (html) => {
  if (!html) return '';
  return html
    .replace(/<[^>]+>/g, ' ')      // Remove HTML tags
    .replace(/&nbsp;/g, ' ')       // Replace &nbsp;
    .replace(/\s+/g, ' ')          // Collapse whitespace
    .trim();
};

const ForumBodySingleLinePreview = ({ 
  item, 
  isDark,
  textColor,
  style,
  numberOfLines = 1,
  lineHeight = 23,
  showResource = true
}) => {
  const forumPreview = useMemo(() => cleanHtml(item.forum_body), [item.forum_body]);
  const resourcePreview = useMemo(() => cleanHtml(item.resource_body), [item.resource_body]);

  const textColorFinal = textColor || (isDark ? '#fff' : '#000');

  return (
    <View style={[styles.container, style]}>
      {forumPreview && (
        <Text
          numberOfLines={numberOfLines}
          ellipsizeMode="tail"
          style={[
            styles.text,
            styles.forumText,
            { color: textColorFinal, lineHeight }
          ]}
        >
          {forumPreview}
        </Text>
      )}
      
      {showResource && resourcePreview && (
        <Text
          numberOfLines={numberOfLines}
          ellipsizeMode="tail"
          style={[
            styles.text,
            styles.resourceText,
            { color: textColorFinal, lineHeight }
          ]}
          onPress={() => item.resource_url && handleUrlPress(item.resource_url)}
        >
          {resourcePreview}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 0,
    paddingHorizontal: 0
  },
  text: {
    // fontWeight: '500',
  },
  forumText: {
    fontSize: 15,
  },
  resourceText: {
    fontSize: 14,
    color: '#0066CC',
    // textDecorationLine: 'underline'
  }
});

export default React.memo(ForumBodySingleLinePreview);