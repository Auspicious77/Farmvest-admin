import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  ViewStyle,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/theme/colors';
import Loading from './Loading';

interface ScreenProps {
  children: React.ReactNode;
  scrollable?: boolean;
  loading?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  loadingText?: string;
  safeArea?: boolean;
  keyboardAvoid?: boolean;
  backgroundColor?: string;
  contentContainerStyle?: ViewStyle;
  style?: ViewStyle;
}

const Screen: React.FC<ScreenProps> = ({
  children,
  scrollable = false,
  loading = false,
  refreshing = false,
  onRefresh,
  loadingText,
  safeArea = true,
  keyboardAvoid = false,
  backgroundColor = colors.background,
  contentContainerStyle,
  style,
}) => {
  const Container = safeArea ? SafeAreaView : View;

  const content = (
    <Container style={[styles.container, { backgroundColor }, style]}>
      {loading ? (
        <Loading fullScreen text={loadingText} />
      ) : scrollable ? (
        <ScrollView
          contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            ) : undefined
          }
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, contentContainerStyle]}>{children}</View>
      )}
    </Container>
  );

  if (keyboardAvoid) {
    return (
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {content}
      </KeyboardAvoidingView>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
  },
});

export default Screen;
