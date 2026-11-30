import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  TextInput,
  Dimensions,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { setLocationModalVisible, setCityAndPersist } from "../../store/slices/locationSlice";
import { setSelectedCity, fetchApprovedListings } from "../../store/slices/listingsSlice";
import { POPULAR_CITIES, CityLocation } from "../../constants/locations";
import { THEME } from "../../constants/theme";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// Normalizer: strips punctuation and trims
const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\w\s\u0980-\u09FF]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// Phonetic key: handles 'h' variations like dhaka <-> daka, khulna <-> kulna
const phoneticKey = (text: string) =>
  normalize(text)
    .replace(/h/g, "")
    .replace(/cc/g, "k")
    .replace(/c/g, "k");

export const LocationModal: React.FC = () => {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const visible = useAppSelector((state) => state.location.locationModalVisible);
  const selectedCity = useAppSelector((state) => state.location.selectedCity);
  const [search, setSearch] = useState("");

  const q = normalize(search);
  const qPhonetic = phoneticKey(search);

  const filteredCities = POPULAR_CITIES.filter((c) => {
    if (!q) return true;

    const nameNorm = normalize(c.name);
    const stateNorm = normalize(c.state);
    const bnNorm = c.nameBn ? normalize(c.nameBn) : "";

    // 1. Exact or partial substring match on English name, Division or Bangla name
    if (
      nameNorm.includes(q) ||
      stateNorm.includes(q) ||
      bnNorm.includes(q)
    ) {
      return true;
    }

    // 2. Check predefined aliases (e.g. "daka" for Dhaka, "chittagong" or "ctg" for Chattogram)
    if (
      c.aliases &&
      c.aliases.some((alias) => {
        const aNorm = normalize(alias);
        return aNorm.includes(q) || q.includes(aNorm);
      })
    ) {
      return true;
    }

    // 3. Phonetic match (removing silent 'h' or transliteration differences)
    if (qPhonetic.length >= 2) {
      const namePhonetic = phoneticKey(c.name);
      if (namePhonetic.includes(qPhonetic) || qPhonetic.includes(namePhonetic)) {
        return true;
      }
    }

    return false;
  });

  const handleSelect = (city: CityLocation) => {
    dispatch(setCityAndPersist(city.name));
    dispatch(setSelectedCity(city.name));
    dispatch(fetchApprovedListings({ city: city.name, page: 1, refresh: true }));
  };

  const handleClose = () => {
    dispatch(setLocationModalVisible(false));
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.backdrop}>
        {/* Tapping outside closes modal */}
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={handleClose}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboardAvoid}
        >
          <View style={[styles.sheetContainer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
            <View style={styles.handleBar} />

            <View style={styles.header}>
              <Text style={styles.title}>স্থান নির্বাচন করুন / Select Location</Text>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={handleClose}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={22} color={THEME.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchWrapper}>
              <Ionicons name="search-outline" size={18} color={THEME.colors.textMuted} />
              <TextInput
                style={styles.searchInput}
                value={search}
                onChangeText={setSearch}
                placeholder="শহর বা বিভাগ খুঁজুন (Search city or division)..."
                placeholderTextColor={THEME.colors.textMuted}
                autoCorrect={false}
                autoCapitalize="none"
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch("")}>
                  <Ionicons name="close-circle" size={18} color={THEME.colors.textMuted} />
                </TouchableOpacity>
              )}
            </View>

            {/* Cities List */}
            <FlatList
              data={filteredCities}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              style={styles.list}
              contentContainerStyle={styles.listContent}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Ionicons name="location-outline" size={44} color={THEME.colors.textMuted} />
                  <Text style={styles.emptyTitle}>কোনো স্থান পাওয়া যায়নি</Text>
                  <Text style={styles.emptySub}>
                    "{search}" এর সাথে কোনো শহরের মিল পাওয়া যায়নি। অন্য বানান দিয়ে চেষ্টা করুন।
                  </Text>
                </View>
              }
              renderItem={({ item }) => {
                const isSelected = selectedCity.toLowerCase() === item.name.toLowerCase();
                return (
                  <TouchableOpacity
                    style={[styles.cityRow, isSelected && styles.selectedRow]}
                    onPress={() => handleSelect(item)}
                  >
                    <View style={styles.cityLeft}>
                      <View style={[styles.pinCircle, isSelected && styles.selectedPinCircle]}>
                        <Ionicons
                          name="location"
                          size={16}
                          color={isSelected ? "#FFFFFF" : THEME.colors.primary}
                        />
                      </View>
                      <View>
                        <Text style={[styles.cityName, isSelected && styles.selectedCityName]}>
                          {item.name} {item.nameBn ? `(${item.nameBn})` : ""}
                        </Text>
                        <Text style={styles.cityState}>{item.state}</Text>
                      </View>
                    </View>

                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={20} color={THEME.colors.primary} />
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: THEME.colors.backdrop,
    justifyContent: "flex-end",
  },
  keyboardAvoid: {
    width: "100%",
  },
  sheetContainer: {
    backgroundColor: THEME.colors.surface,
    borderTopLeftRadius: THEME.radii.xl,
    borderTopRightRadius: THEME.radii.xl,
    height: Math.min(SCREEN_HEIGHT * 0.72, 540),
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: THEME.colors.border,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 6,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
    color: THEME.colors.text,
  },
  closeBtn: {
    padding: 4,
  },
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: THEME.colors.background,
    marginHorizontal: 16,
    marginVertical: 10,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: THEME.radii.md,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: THEME.colors.text,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  cityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: THEME.radii.md,
    marginBottom: 4,
  },
  selectedRow: {
    backgroundColor: THEME.colors.primaryLight,
  },
  cityLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  pinCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: THEME.colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedPinCircle: {
    backgroundColor: THEME.colors.primary,
  },
  cityName: {
    fontSize: 14,
    fontWeight: "600",
    color: THEME.colors.text,
  },
  selectedCityName: {
    color: THEME.colors.primary,
    fontWeight: "700",
  },
  cityState: {
    fontSize: 12,
    color: THEME.colors.textMuted,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 36,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: THEME.colors.text,
    marginTop: 10,
  },
  emptySub: {
    fontSize: 12,
    color: THEME.colors.textMuted,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 18,
  },
});