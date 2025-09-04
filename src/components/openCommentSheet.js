import {
  View,
  Dimensions,
  TouchableWithoutFeedback,
  StyleSheet,
  Keyboard,
  Platform,
} from 'react-native';
import { useMemo } from 'react';
import CommentsSection from './CommentSection';
import CommentInputBar from './InputBar';
import { useTheme } from '../screens/ThemeContext';
import { UserProvider } from '../UserContext';

const screenHeight = Dimensions.get('window').height;

export const openCommentSheet = ({
  forum_id,
  currentUserId,
  openSheet,
  commentSectionRef,
  highlightCommentId = null,
  setHighlightCommentId,
  navigation,
  authorName,
  gender,
  onCommentAdded,
  onCommentDeleted,
}) => {
const getSheetHeight = () => {
  if (Platform.OS === 'android') {
    const androidVersion = Platform.Version;


    const height = androidVersion >= 35 ? screenHeight * 0.86 : screenHeight * 0.93;


    return height;
  }

  return screenHeight * 0.85;
};


  const CommentSheetContent = () => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    const styles = useMemo(() => getStyles(isDark), [isDark]);

    const closeHandler = () => {
      openSheet(null);
      setHighlightCommentId?.(null);
      Keyboard.dismiss();
    };

    return (
      <View style={styles.container}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={{ flex: 1 }}>
            <CommentsSection
              forum_id={forum_id}
              currentUserId={currentUserId}
              ref={commentSectionRef}
              closeBottomSheet={closeHandler}
              highlightCommentId={highlightCommentId}
              navigation={navigation}
              onCommentDeleted={onCommentDeleted}
            />
          </View>
        </TouchableWithoutFeedback>

        <CommentInputBar
          storedUserId={currentUserId}
          forum_id={forum_id}
          authorName={authorName}
          gender={gender}
          navigation={navigation}
          onCommentAdded={(newCommentData) => {
            commentSectionRef.current?.handleCommentAdded(newCommentData);
            commentSectionRef.current?.closeDropdowns?.();
            onCommentAdded?.();
          }}
          onEditComplete={(updatedComment) => {
            commentSectionRef.current?.handleEditComplete(updatedComment);
          }}
        />
      </View>
    );
  };

  const CommentSheetWrapper = () => (
    <UserProvider>
      <CommentSheetContent />
    </UserProvider>
  );

  const height = getSheetHeight();


  openSheet(<CommentSheetWrapper />, height);
};

const getStyles = (isDark) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#000' : '#fff',
      justifyContent: 'space-between',
    },
  });
