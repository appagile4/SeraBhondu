import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchNotifications,
  markAllNotificationsReadThunk,
  markNotificationAsReadInState,
} from "../store/slices/notificationsSlice";
import { notificationsApi } from "../services/api";
import { THEME } from "../constants/theme";
import { useLanguage } from "../hooks/useLanguage";

export default function NotificationsScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const { isEn, t } = useLanguage();
  const { notifications, unreadCount, isLoading } = useAppSelector(
    (state) => state.notifications
  );

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const onRefresh = () => {
    dispatch(fetchNotifications());
  };

  const handleMarkAllRead = () => {
    dispatch(markAllNotificationsReadThunk());
  };

  const handleNotificationPress = async (item: any) => {
    if (!item.isRead) {
      dispatch(markNotificationAsReadInState(item._id));
      notificationsApi.markRead(item._id).catch(() => {});
    }

    if (item.link) {
      if (item.link.startsWith("/listing/")) {
        const slug = item.link.replace("/listing/", "");
        router.push({ pathname: "/listing/[slug]", params: { slug } } as any);
      } else if (item.link.startsWith("/chat/")) {
        const id = item.link.replace("/chat/", "");
        router.push({ pathname: "/chat/[id]", params: { id } } as any);
      }
    }
  };

  const formatNotificationTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(isEn ? "en-US" : "bn-BD", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  const getLocalizedNotification = (rawTitle: string, rawMessage: string) => {
    if (!rawTitle) return { title: "", message: rawMessage || "" };

    if (!isEn) {
      // Bangla localization for system notifications
      if (rawTitle.includes("Advertisement Approved")) {
        return {
          title: "বিজ্ঞাপন অনুমোদিত হয়েছে! 🎉",
          message: rawMessage.replace(
            /Congratulations! Your advertisement "(.*?)" has been approved and is now live on Serabondhu\./i,
            'অভিনন্দন! আপনার বিজ্ঞাপন "$1" অনুমোদিত হয়েছে এবং এখন সেরা বন্ধুতে লাইভ।'
          ),
        };
      }
      if (rawTitle.includes("Advertisement Review Update")) {
        return {
          title: "বিজ্ঞাপন পর্যালোচনার আপডেট",
          message: rawMessage.replace(
            /Your advertisement "(.*?)" was not approved\. Reason: (.*?)\. You may edit and resubmit your advertisement\./i,
            'আপনার বিজ্ঞাপন "$1" অনুমোদিত হয়নি। কারণ: $2। আপনি সংশোধন করে পুনরায় জমা দিতে পারেন।'
          ),
        };
      }
      if (rawTitle.includes("Deal Closed") || rawTitle.includes("Item Sold")) {
        return {
          title: "পণ্য বিক্রয় সম্পন্ন হয়েছে 🎉",
          message: rawMessage.replace(
            /Your advertisement "(.*?)" has been recorded as SOLD(.*)/i,
            'আপনার বিজ্ঞাপন "$1" বিক্রি সম্পন্ন হয়েছে$2'
          ),
        };
      }
      if (rawTitle.includes("New Message") || rawTitle.includes("Message Received")) {
        return {
          title: "নতুন বার্তা এসেছে 💬",
          message: rawMessage,
        };
      }
    } else {
      // English localization for system notifications
      if (rawTitle.includes("বিজ্ঞাপন অনুমোদিত")) {
        return {
          title: "Advertisement Approved! 🎉",
          message: "Congratulations! Your advertisement has been approved and is now live on Serabondhu.",
        };
      }
      if (rawTitle.includes("পর্যালোচনার আপডেট")) {
        return {
          title: "Advertisement Review Update",
          message: rawMessage,
        };
      }
      if (rawTitle.includes("বিক্রয় সম্পন্ন") || rawTitle.includes("বিক্রি সম্পন্ন")) {
        return {
          title: "Deal Closed / Item Sold 🎉",
          message: rawMessage,
        };
      }
    }

    return { title: rawTitle, message: rawMessage };
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={22} color={THEME.colors.text} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {isEn ? "Notifications" : "নোটিফিকেশন"}
        </Text>

        {unreadCount > 0 ? (
          <TouchableOpacity onPress={handleMarkAllRead} activeOpacity={0.7}>
            <Text style={styles.readAllText}>
              {isEn ? "Mark all read" : "সব পঠিত"}
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 44 }} />
        )}
      </View>

      <View style={styles.container}>
        <FlatList
          data={notifications}
          keyExtractor={(item) => item._id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: Math.max(insets.bottom, 24) },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={onRefresh}
              colors={[THEME.colors.primary]}
              tintColor={THEME.colors.primary}
            />
          }
          renderItem={({ item }) => {
            const localized = getLocalizedNotification(item.title, item.message);
            return (
              <TouchableOpacity
                style={[styles.notificationCard, !item.isRead && styles.unreadCard]}
                onPress={() => handleNotificationPress(item)}
                activeOpacity={0.7}
              >
                <View style={[styles.iconWrap, !item.isRead && styles.unreadIconWrap]}>
                  <Ionicons
                    name={
                      item.type === "message"
                        ? "chatbubbles"
                        : item.type === "ad_approved"
                        ? "checkmark-circle"
                        : "notifications"
                    }
                    size={20}
                    color={!item.isRead ? THEME.colors.primary : THEME.colors.textSecondary}
                  />
                </View>

                <View style={styles.contentWrap}>
                  <View style={styles.topRow}>
                    <Text style={[styles.title, !item.isRead && styles.unreadTitle]}>
                      {localized.title}
                    </Text>
                    {!item.isRead && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={styles.message}>{localized.message}</Text>
                  <Text style={styles.time}>{formatNotificationTime(item.createdAt)}</Text>
                </View>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            !isLoading ? (
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIconCircle}>
                  <Ionicons name="notifications-off-outline" size={44} color={THEME.colors.textMuted} />
                </View>
                <Text style={styles.emptyTitle}>
                  {isEn ? "No notifications yet" : "কোনো নোটিফিকেশন নেই"}
                </Text>
                <Text style={styles.emptySubtitle}>
                  {isEn
                    ? "You will see advertisement updates and messages here."
                    : "বিজ্ঞাপনের আপডেট বা নতুন মেসেজ আসলে আপনি এখানে দেখতে পাবেন।"}
                </Text>
              </View>
            ) : (
              <ActivityIndicator style={{ marginTop: 40 }} color={THEME.colors.primary} />
            )
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: THEME.colors.surface,
  },
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: THEME.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: THEME.colors.text,
  },
  readAllText: {
    fontSize: 12,
    fontWeight: "700",
    color: THEME.colors.primary,
  },
  listContent: {
    paddingVertical: 8,
  },
  notificationCard: {
    flexDirection: "row",
    backgroundColor: THEME.colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.borderLight,
  },
  unreadCard: {
    backgroundColor: THEME.colors.primaryLight,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  unreadIconWrap: {
    backgroundColor: "#FFFFFF",
  },
  contentWrap: {
    flex: 1,
    marginLeft: 12,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 13,
    fontWeight: "600",
    color: THEME.colors.text,
    flex: 1,
  },
  unreadTitle: {
    fontWeight: "800",
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME.colors.accent,
    marginLeft: 6,
  },
  message: {
    fontSize: 12,
    color: THEME.colors.textSecondary,
    lineHeight: 18,
    marginTop: 2,
  },
  time: {
    fontSize: 10,
    color: THEME.colors.textMuted,
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingTop: 80,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: THEME.colors.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    color: THEME.colors.textSecondary,
    textAlign: "center",
    lineHeight: 18,
  },
});
