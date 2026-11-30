import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Dimensions,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  searchListingsThunk,
  clearSearchResults,
} from "../store/slices/listingsSlice";
import { ProductCard } from "../components/common/ProductCard";
import { CATEGORIES } from "../constants/categories";
import { THEME } from "../constants/theme";
import { useLanguage } from "../hooks/useLanguage";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - 44) / 2;

const POPULAR_SEARCH_TAGS = [
  { id: "1", en: "iPhone 14 Pro", bn: "আইফোন ১৪ প্রো", query: "iPhone 14 Pro" },
  { id: "2", en: "Yamaha R15", bn: "ইয়ামাহা R15", query: "Yamaha R15" },
  { id: "3", en: "Toyota Corolla", bn: "টয়োটা করোলা", query: "Toyota Corolla" },
  { id: "4", en: "Dhaka Apartment", bn: "ঢাকা ফ্ল্যাট / অ্যাপার্টমেন্ট", query: "Dhaka Apartment" },
  { id: "5", en: "Samsung Galaxy S23", bn: "স্যামসাং গ্যালাক্সি S23", query: "Samsung Galaxy S23" },
  { id: "6", en: "MacBook Air M2", bn: "ম্যাকবুক এয়ার M2", query: "MacBook Air M2" },
];

export default function SearchScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const { isEn } = useLanguage();
  const params = useLocalSearchParams<{ q?: string; category?: string }>();

  const [query, setQuery] = useState(params.q || "");
  const [activeCategory, setActiveCategory] = useState(params.category || "all");
  const [hasSearched, setHasSearched] = useState(Boolean(params.q || params.category));
  const selectedCity = useAppSelector((state) => state.location.selectedCity);
  const { searchResults, isSearching } = useAppSelector((state) => state.listings);

  useEffect(() => {
    if (params.q || params.category) {
      setHasSearched(true);
      dispatch(
        searchListingsThunk({
          q: params.q,
          category: params.category && params.category !== "all" ? params.category : undefined,
          city: selectedCity,
        })
      );
    }
    return () => {
      dispatch(clearSearchResults());
    };
  }, [dispatch, params.q, params.category, selectedCity]);

  const handleSearch = (searchQuery: string = query, catSlug: string = activeCategory) => {
    const trimmed = searchQuery.trim();
    if (!trimmed && catSlug === "all") {
      setHasSearched(false);
      dispatch(clearSearchResults());
      return;
    }

    setHasSearched(true);
    dispatch(
      searchListingsThunk({
        q: trimmed || undefined,
        category: catSlug !== "all" ? catSlug : undefined,
        city: selectedCity,
      })
    );
  };

  const handleCategoryPress = (catSlug: string) => {
    // Toggle behavior: if already active, toggle back to "all"
    const nextCategory = activeCategory === catSlug ? "all" : catSlug;
    setActiveCategory(nextCategory);

    if (nextCategory === "all" && !query.trim()) {
      setHasSearched(false);
      dispatch(clearSearchResults());
    } else {
      handleSearch(query, nextCategory);
    }
  };

  const handleClearQuery = () => {
    setQuery("");
    if (activeCategory === "all") {
      setHasSearched(false);
      dispatch(clearSearchResults());
    } else {
      handleSearch("", activeCategory);
    }
  };

  const handleSelectRecentSearch = (item: string) => {
    setQuery(item);
    setActiveCategory("all");
    setHasSearched(true);
    dispatch(
      searchListingsThunk({
        q: item,
        category: undefined,
        city: selectedCity,
      })
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Search Header */}
        <View style={styles.searchHeader}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={22} color={THEME.colors.text} />
          </TouchableOpacity>

          <View style={styles.inputWrap}>
            <Ionicons name="search" size={18} color={THEME.colors.primary} />
            <TextInput
              style={styles.searchInput}
              placeholder={isEn ? "Search products, cars, mobiles..." : "পণ্য, গাড়ি, মোবাইল খুঁজুন..."}
              placeholderTextColor={THEME.colors.textMuted}
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => handleSearch(query, activeCategory)}
              returnKeyType="search"
              autoFocus={!params.q}
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={handleClearQuery} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={18} color={THEME.colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={styles.searchActionBtn}
            onPress={() => handleSearch(query, activeCategory)}
            activeOpacity={0.8}
          >
            <Text style={styles.searchActionText}>
              {isEn ? "Search" : "খুঁজুন"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Category Chips Bar */}
        <View style={styles.categoryBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            <TouchableOpacity
              style={[styles.catChip, activeCategory === "all" && styles.catChipActive]}
              onPress={() => handleCategoryPress("all")}
              activeOpacity={0.7}
            >
              <Text style={[styles.catChipText, activeCategory === "all" && styles.catChipTextActive]}>
                {isEn ? "All Categories" : "সব ক্যাটাগরি"}
              </Text>
            </TouchableOpacity>

            {CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat.slug;
              const catTitle = isEn ? cat.name : (cat.nameBn || cat.name);
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.catChip, isSelected && styles.catChipActive]}
                  onPress={() => handleCategoryPress(cat.slug)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.catChipText, isSelected && styles.catChipTextActive]}>
                    {catTitle}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Results or Empty State or Recent Searches */}
        {isSearching ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={THEME.colors.primary} />
            <Text style={styles.loaderText}>
              {isEn ? "Searching advertisements..." : "বিজ্ঞাপন খোঁজা হচ্ছে..."}
            </Text>
          </View>
        ) : searchResults.length > 0 ? (
          <FlatList
            data={searchResults}
            keyExtractor={(item) => item._id}
            numColumns={2}
            columnWrapperStyle={styles.rowWrapper}
            contentContainerStyle={[
              styles.resultsContent,
              { paddingBottom: Math.max(insets.bottom, 24) },
            ]}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              <Text style={styles.resultCountText}>
                {isEn
                  ? `${searchResults.length} ads found`
                  : `${searchResults.length}টি বিজ্ঞাপন পাওয়া গেছে`}
              </Text>
            }
            renderItem={({ item }) => (
              <ProductCard item={item} width={CARD_WIDTH} />
            )}
          />
        ) : hasSearched || activeCategory !== "all" || query.trim() ? (
          <ScrollView
            contentContainerStyle={[
              styles.emptyContainer,
              { paddingBottom: Math.max(insets.bottom, 36) },
            ]}
            showsVerticalScrollIndicator={false}
          >
            <Ionicons name="search-outline" size={54} color={THEME.colors.textMuted} />
            <Text style={styles.emptyTitle}>
              {isEn ? "No advertisements found" : "কোনো বিজ্ঞাপন পাওয়া যায়নি"}
            </Text>
            <Text style={styles.emptySubtitle}>
              {query.trim()
                ? isEn
                  ? `No ads matching "${query}". Try different keywords or browse all categories.`
                  : `"${query}" শব্দের সাথে মিল রেখে কোনো বিজ্ঞাপন নেই। অন্য কোনো শব্দ দিয়ে চেষ্টা করুন।`
                : isEn
                ? "No ads currently available in this category."
                : "এই ক্যাটাগরিতে এই মুহূর্তে কোনো বিজ্ঞাপন পাওয়া যায়নি।"}
            </Text>
            {activeCategory !== "all" && (
              <TouchableOpacity
                style={styles.resetCategoryBtn}
                onPress={() => handleCategoryPress("all")}
                activeOpacity={0.8}
              >
                <Text style={styles.resetCategoryBtnText}>
                  {isEn ? "View All Categories" : "সব ক্যাটাগরি দেখুন"}
                </Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        ) : (
          <ScrollView
            style={styles.suggestionsContainer}
            contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 36) }}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.suggestionTitle}>
              {isEn ? "Popular Searches" : "জনপ্রিয় অনুসন্ধান"}
            </Text>
            <View style={styles.tagWrap}>
              {POPULAR_SEARCH_TAGS.map((tag) => (
                <TouchableOpacity
                  key={tag.id}
                  style={styles.suggestionTag}
                  onPress={() => handleSelectRecentSearch(tag.query)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="trending-up" size={14} color={THEME.colors.primary} />
                  <Text style={styles.suggestionTagText}>
                    {isEn ? tag.en : tag.bn}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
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
  searchHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: THEME.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
    gap: 8,
  },
  backBtn: {
    padding: 4,
  },
  inputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: THEME.colors.background,
    borderRadius: THEME.radii.full,
    paddingHorizontal: 12,
    height: 40,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    gap: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: THEME.colors.text,
  },
  searchActionBtn: {
    backgroundColor: THEME.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: THEME.radii.full,
  },
  searchActionText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  categoryBar: {
    backgroundColor: THEME.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.divider,
    paddingVertical: 8,
  },
  categoryScroll: {
    paddingHorizontal: 16,
    gap: 6,
  },
  catChip: {
    backgroundColor: THEME.colors.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: THEME.radii.full,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  catChipActive: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  catChipText: {
    fontSize: 11,
    color: THEME.colors.textSecondary,
    fontWeight: "600",
  },
  catChipTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  loaderWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loaderText: {
    marginTop: 10,
    fontSize: 13,
    color: THEME.colors.textSecondary,
  },
  rowWrapper: {
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  resultsContent: {
    paddingTop: 12,
    paddingBottom: 24,
  },
  resultCountText: {
    paddingHorizontal: 16,
    marginBottom: 10,
    fontSize: 12,
    fontWeight: "600",
    color: THEME.colors.textSecondary,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingTop: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: THEME.colors.text,
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 13,
    color: THEME.colors.textMuted,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 18,
  },
  resetCategoryBtn: {
    marginTop: 18,
    backgroundColor: THEME.colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: THEME.radii.full,
  },
  resetCategoryBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  suggestionsContainer: {
    padding: 20,
  },
  suggestionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: THEME.colors.text,
    marginBottom: 12,
  },
  tagWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  suggestionTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: THEME.colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: THEME.radii.full,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    gap: 6,
  },
  suggestionTagText: {
    fontSize: 12,
    color: THEME.colors.textSecondary,
    fontWeight: "500",
  },
});
