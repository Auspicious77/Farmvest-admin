import React from 'react';
import { View, Text, Image, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

interface AvatarProps {
  uri?: string;
  name?: string;
  size?: number;
  showBadge?: boolean;
  badgeColor?: string;
}

const Avatar: React.FC<AvatarProps> = ({
  uri,
  name,
  size = 48,
  showBadge = false,
  badgeColor = colors.success,
}) => {
  const getInitials = (fullName?: string): string => {
    if (!fullName) return '?';
    
    const names = fullName.trim().split(' ');
    if (names.length === 1) {
      return names[0].charAt(0).toUpperCase();
    }
    
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  const containerStyle: ViewStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  const badgeSize = size * 0.25;
  const badgeStyle: ViewStyle = {
    width: badgeSize,
    height: badgeSize,
    borderRadius: badgeSize / 2,
    backgroundColor: badgeColor,
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {uri ? (
        <Image source={{ uri }} style={styles.image} />
      ) : (
        <View style={[styles.placeholder, containerStyle]}>
          {name ? (
            <Text style={[styles.initials, { fontSize: size * 0.4 }]}>
              {getInitials(name)}
            </Text>
          ) : (
            <Ionicons name="person" size={size * 0.5} color={colors.gray[400]} />
          )}
        </View>
      )}
      {showBadge && <View style={badgeStyle} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    backgroundColor: colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    fontWeight: '700',
    color: colors.gray[600],
  },
});

export default Avatar;
