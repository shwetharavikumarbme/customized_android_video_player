import React, { useEffect, useState, useRef, useCallback, useMemo, useContext } from 'react';
import {
  View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator,
  TextInput, RefreshControl, StyleSheet,
  Keyboard,
  SafeAreaView,
  PanResponder,
  Animated,
  TouchableWithoutFeedback,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useNavigationState } from '@react-navigation/native';


import apiClient from '../../apiClient';
import { useDispatch, useSelector } from 'react-redux';
import { setProducts } from '../../ProductSlice';
import { useTheme } from '../ThemeContext';
import fetchSignedUrls from '../../components/fetchSignedUrls';
import { highlightText } from '../../components/Utils';
import { NetworkContext } from '../../components/NetworkContext';
import NetworkStatusBanner from '../../components/NetworkStatusBanner';
const JobListScreen = React.lazy(() => import('../Job/CompanyJobListScreen'));
const CompanySettingScreen = React.lazy(() => import('../Profile/UserSettingScreen'));
const CompanyHomeScreen = React.lazy(() => import('../HomeScreen'));
const PageView = React.lazy(() => import('../Forum/ForumAllPage'));
const AllproductsUserScreen = () => {


  const { isConnected } = useContext(NetworkContext);
  const [pendingSearchQuery, setPendingSearchQuery] = useState('');



  const { theme } = useTheme(); // get current theme and toggle function

  const isDark = theme === 'dark';

  const styles = useMemo(() => getStyles(isDark), [isDark]);


  const products = useSelector(state => state.product.products);





  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [imageUrls, setImageUrls] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const searchInputRef = useRef(null);
  const navigation = useNavigation();

  const [filteredCategories, setFilteredCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState({});
  const [isFilterOpen, setIsFilterOpen] = useState(false); // Track filter visibility



  const filterSlideAnim = useRef(new Animated.Value(500)).current;






  const handleScroll = (event) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    scrollOffsetY.current = offsetY;
  };




  const tabNameMap = {


    AllproductScreenList: 'Products',


  };
  const flatListRef = useRef(null);
  const scrollOffsetY = useRef(0);


  const currentRouteName = useNavigationState((state) => {
    const route = state.routes[state.index];

    return route.name;
  });

  const tabConfig = [
    { name: "Home", component: CompanyHomeScreen, focusedIcon: 'home', unfocusedIcon: 'home-outline', iconComponent: Icon },
    { name: "Jobs", component: JobListScreen, focusedIcon: 'briefcase', unfocusedIcon: 'briefcase-outline', iconComponent: Icon },
    { name: "Feed", component: PageView, focusedIcon: 'rss', unfocusedIcon: 'rss-box', iconComponent: Icon },
    { name: "Products", component: AllproductsUserScreen, focusedIcon: 'shopping', unfocusedIcon: 'shopping-outline', iconComponent: Icon },
    { name: "Settings", component: CompanySettingScreen, focusedIcon: 'cog', unfocusedIcon: 'cog-outline', iconComponent: Icon },
  ];

  useEffect(() => {
    Animated.timing(filterSlideAnim, {
      toValue: isFilterOpen ? 0 : 500,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isFilterOpen]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dx) > 20,

      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dx > 0) {
          filterSlideAnim.setValue(gestureState.dx);
        }
      },

      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > 100) {
          Animated.timing(filterSlideAnim, {
            toValue: 500,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            setIsFilterOpen(false);
            filterSlideAnim.setValue(0);
          });
        } else {
          Animated.spring(filterSlideAnim, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const clearFilters = () => {
    if (Object.keys(selectedCategories).length > 0) {
      setSelectedCategories({}); // Clear selected categories
      handleRefresh(); // Refresh only if there were selected categories
    }
    setIsFilterOpen(false); // Close the filter in both cases
  };
  const [pendingSelectedCategories, setPendingSelectedCategories] = useState({});

  const applyFilters = () => {
    // Update the selected categories
    setSelectedCategories(pendingSelectedCategories);

    // Get currently selected category keys
    const selectedCategoryKeys = Object.keys(pendingSelectedCategories)
      .filter(key => pendingSelectedCategories[key]);

    // Close filter dialog
    setIsFilterOpen(false);


    // Handle search differently based on whether we have categories or not
    if (selectedCategoryKeys.length > 0) {
      // We have active filters - search with them
      handleSearch(pendingSearchQuery.trim(), selectedCategoryKeys);
    } else {
      // No categories selected - refresh to show all items
      handleRefresh(); // This should reset to initial unfiltered state
    }

    // Blur the input if needed
    searchInputRef.current?.blur();
  };



  const handleFilterClick = () => {
    setPendingSelectedCategories(selectedCategories); // copy current selections
    setFilteredCategories(categories);
    setIsFilterOpen(prevState => !prevState);
  };

  const toggleCheckbox = (category) => {
    setPendingSelectedCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const categories = [
    "3D Printing in Healthcare", "Biomedical Research Equipment", "Biomedical Sensors & Components",
    "Biomedical Testing Equipment", "Biotechnology & Life Sciences", "Healthcare & Hospital Services",
    "Healthcare IT & AI Solutions", "Hospital & Clinical Equipment", "Laboratory & Testing Equipment",
    "Medical Consumables & Disposables", "Medical Devices", "Medical Implants & Prosthetics",
    "Oxygen & Respiratory Care", "Rehabilitation & Assistive Devices"
  ];




  const [initialLoading, setInitialLoading] = useState(true);
  const fetchProducts = async (lastKey = null, isRefresh = false) => {
    // Prevent multiple simultaneous requests
    if ((loading && !isRefresh) || loadingMore) {

      return;
    }

    // Set appropriate loading states
    if (!lastKey && !isRefresh) {

      setInitialLoading(true);
    } else if (isRefresh) {

      setRefreshing(true);
    } else if (lastKey) {

      setLoadingMore(true);
    } else {

      setLoading(true);
    }

    try {
      const requestData = {
        command: "getAllProducts",
        limit: 5,
        ...(lastKey && { lastEvaluatedKey: lastKey }),
      };


      const res = await apiClient.post('/getAllProducts', requestData);

      const newProducts = res?.data?.response || [];
      const newLastKey = res.data.lastEvaluatedKey || null;

      // Update products in Redux store
      let updatedProducts;
      if (isRefresh) {
        updatedProducts = newProducts;

      } else if (lastKey) {
        updatedProducts = [...products, ...newProducts].reduce((acc, current) => {
          const exists = acc.find(item => item.product_id === current.product_id);
          return exists ? acc : acc.concat([current]);
        }, []);

      } else {
        updatedProducts = newProducts;

      }

      dispatch(setProducts(updatedProducts));
      setLastEvaluatedKey(newLastKey);



      fetchProductImageUrls(newProducts);

    } catch (error) {

    } finally {

      setInitialLoading(false);
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };





  useEffect(() => {

    fetchProducts(); // Fetch on mount

  }, []);



  const dispatch = useDispatch();
  const fetchProductImageUrls = async (products) => {
    // No caching - just fetch URLs for all products with images
    const itemsWithImages = products
      .filter(p => p.images?.[0])
      .map(p => ({
        product_id: p.product_id,
        fileKey: p.images[0], // First image
      }));

    if (itemsWithImages.length === 0) return;

    try {
      // Fetch signed URLs for all items with images
      const newUrls = await fetchSignedUrls(itemsWithImages, 'product_id', 'fileKey');

      // Update state with new URLs
      setImageUrls(prevUrls => ({ ...prevUrls, ...newUrls }));
    } catch (error) {

    }
  };

  useEffect(() => {
    if (isConnected && products.length) {
      fetchProductImageUrls(products);
    }
  }, [products, isConnected]);







  const [searchResults, setSearchResults] = useState([]);  // For search results

  const [searchCount, setSearchCount] = useState(0);










  const handleSearch = async (text, categories = []) => {
    setSearchQuery(text);

    if (text.trim() === "" && categories.length === 0) {
      setSearchResults([]);
      setSearchCount(0);
      return;
    }

    setLoading(true);

    try {
      const requestData = {
        command: "searchProducts",
        searchQuery: text.trim(),
        categories: categories.length > 0 ? categories : undefined,
      };

      const res = await apiClient.post('/searchProducts', requestData);

      const jobs = res.data.response || [];
      const count = res.data.count || jobs.length;
      setSearchResults(jobs);
      setSearchCount(count);



      fetchProductImageUrls(searchResults);
    } catch (error) {

    } finally {
      setLoading(false);
    }
  };






  const isRefreshingRef = useRef(false);
  const handleRefresh = async () => {
    if (isRefreshingRef.current || refreshing) return;

    isRefreshingRef.current = true;
    setRefreshing(true);

    // Reset all search/filter states
    setSearchQuery('');
    setSelectedCategories({});
    setPendingSelectedCategories({});
    setSearchResults([]);
    setSearchCount(0);

    // Clear existing products before refresh
    dispatch(setProducts([]));

    // Force full refresh with larger limit
    await fetchProducts(null);

    isRefreshingRef.current = false;
  };



  const handleAddProduct = (product) => {
    if (!isConnected) return;
    setTimeout(() => {
      navigation.navigate('ProductDetailsScreen', { product_id: product.product_id, company_id: product.company_id });

    }, 300);
  };


  const renderItem = ({ item, index }) => {
    // Get the currently selected categories
    const selectedCategoryNames = Object.keys(selectedCategories)
      .filter(key => selectedCategories[key]);


    const hasCategoryFilter = selectedCategoryNames.length > 0;

    return (
      <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={() => handleAddProduct(item)}>
        <View style={styles.productImageContainer}>
          {imageUrls[item.product_id] ? (
            <Image source={{ uri: imageUrls[item.product_id] }} style={styles.productImage} />
          ) : (
            <View style={styles.productImagePlaceholder} />
          )}
        </View>

        <View style={styles.cardContent}>
          <View>
            <Text numberOfLines={1} style={styles.title}>
              {searchQuery ? highlightText(item.title || ' ', searchQuery) : item.title || ' '}
            </Text>

            <Text numberOfLines={1} style={styles.category}>
              {highlightText(item.specifications.model_name || ' ', [...(searchQuery ? [searchQuery] : []), ...selectedCategoryNames])}
            </Text>

            {/* Only show category text if category filters are applied */}
            {hasCategoryFilter && (
              <Text numberOfLines={1} style={styles.category}>
                {highlightText(item.category || ' ', [...(searchQuery ? [searchQuery] : []), ...selectedCategoryNames])}
              </Text>
            )}

            <Text numberOfLines={1} style={styles.description}>
              {searchQuery ? highlightText(item.description || ' ', searchQuery) : item.description || ' '}
            </Text>

            <Text numberOfLines={1} style={styles.company}>
              {searchQuery ? highlightText(item.company_name || ' ', searchQuery) : item.company_name || ' '}
            </Text>

            {item.price && item.price.trim() !== '' ? (
              <View style={styles.priceRow}>
                <Text numberOfLines={1} style={styles.price}>₹ {item.price}</Text>
              </View>
            ) : (
              <Text style={styles.category}>Undefined</Text>
            )}
          </View>

          <View style={styles.productDetailsContainer}>
            <Text numberOfLines={1} style={styles.productDetailsText}>View details</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };



  return (
    <SafeAreaView style={styles.container}>
      <NetworkStatusBanner />

      <View style={styles.container}>



        <View style={styles.searchContainer}>

          <View style={styles.searchContainer1}>
            <View style={styles.inputContainer}>

              <TouchableOpacity onPress={() => searchInputRef.current?.focus()} activeOpacity={1}  >
                <Icon name="magnify" size={20} color="gray" style={styles.icon} />
              </TouchableOpacity>

              <TextInput
                style={styles.searchInput}
                placeholder='Search'
                ref={searchInputRef}
                placeholderTextColor="gray"
                value={searchQuery}
                onChangeText={handleSearch}
              />


            </View>

          </View>

          <TouchableOpacity onPress={handleFilterClick} style={styles.circle}>
            <Icon name="filter-variant" size={24} color={isDark ? "white" : "#075cab"} />
          </TouchableOpacity>
        </View>



        <View style={styles.dividerMain} />

        <>
          {/* Show full-screen loader during initial load */}
          {initialLoading && (
            <View style={styles.fullScreenLoader}>
              <ActivityIndicator size="large" color={isDark ? "white" : "#075cab"} />
            </View>
          )}

          {!initialLoading && (
            <FlatList

              data={searchQuery.trim() !== '' || Object.keys(selectedCategories).length > 0
                ? searchResults
                : products}

              renderItem={renderItem}
              ref={flatListRef}
              style={styles.scrollView}
              onScroll={handleScroll}
              onScrollBeginDrag={() => {
                Keyboard.dismiss()
              }}
              keyboardShouldPersistTaps="handled"
              keyExtractor={(item, index) => `${item.product_id}-${index}`}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.flatListContainer}
              onEndReached={() => {
                if (searchQuery.trim() === '' && lastEvaluatedKey && !loadingMore) {
                  fetchProducts(lastEvaluatedKey);
                }
              }}
              onEndReachedThreshold={0.3} // Changed from 0.5 to trigger earlier
              ListFooterComponent={
                loadingMore ? (
                  <ActivityIndicator size="small" color={isDark ? "white" : "#075cab"}
                    style={{ marginVertical: 20 }} />
                ) : null
              }
              ListHeaderComponent={
                <View >
                  {(searchQuery.trim() !== '' || Object.keys(selectedCategories).length > 0) && (
                    <Text style={styles.companyCount}>{searchCount} product found</Text>
                  )}
                </View>
              }

              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                  colors={[isDark ? 'black' : '#075cab']}
                />
              }
              // Add this to improve performance
              initialNumToRender={10}
              maxToRenderPerBatch={10}
              windowSize={10}

            />

          )}

        </>

        {isFilterOpen && (
          <View style={StyleSheet.absoluteFill}>
            {/* Transparent overlay to detect outside touches */}
            <TouchableWithoutFeedback onPress={() => setIsFilterOpen(false)}>
              <View style={styles.overlay} />
            </TouchableWithoutFeedback>

            <Animated.View
              style={[
                styles.filterContainer,
                {
                  transform: [{ translateX: filterSlideAnim }],
                },
              ]}
              {...panResponder.panHandlers}
            >
              {/* Filter content */}
              <View style={styles.buttonWrapper}>
                <TouchableOpacity onPress={clearFilters} style={styles.clearButton}>
                  <Text style={styles.clearButtonText}>Clear</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={applyFilters} style={styles.applyButton}>
                  <Text style={styles.applyButtonText}>Apply</Text>
                </TouchableOpacity>
              </View>

              <Text style={{ color: 'gray', fontSize: 15 }}>Select Category:</Text>
              <View style={styles.dividerMain} />

              <FlatList
                data={filteredCategories}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => toggleCheckbox(item)}
                    style={styles.checkboxContainer}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        pendingSelectedCategories[item] && styles.checkboxChecked, // ✅ use pending
                      ]}
                    >
                      {pendingSelectedCategories[item] && (
                        <Icon name="check" size={12} color="#fff" />
                      )}
                    </View>
                    <Text style={styles.checkboxLabel}>{item}</Text>
                  </TouchableOpacity>
                )}
                contentContainerStyle={{ paddingBottom: '30%' }}
                showsVerticalScrollIndicator={false}
              />

            </Animated.View>
          </View>
        )}

        <View style={styles.bottomNavContainer}>
          {tabConfig.map((tab, index) => {
            // Check if the mapped route name matches the tab name
            const isFocused = tabNameMap[currentRouteName] === tab.name;

            return (
              <TouchableOpacity
                key={index}
                onPress={() => {

                  const targetTab = tab.name;

                  if (isFocused) {
                    if (scrollOffsetY.current > 0) {
                      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });

                      setTimeout(() => {
                        handleRefresh();
                      }, 300);
                    } else {
                      handleRefresh();
                    }
                  } else {
                    navigation.navigate(targetTab);
                  }



                }}
                style={styles.navItem}
              >

                <tab.iconComponent
                  name={isFocused ? tab.focusedIcon : tab.unfocusedIcon}
                  size={22}
                  color={isFocused ? (isDark ? '#075cab' : '#075cab') : (isDark ? '#ccc' : 'black')} // Adjust color based on dark mode
                />
                <Text
                  style={[
                    styles.navText,
                    {
                      color: isFocused
                        ? '#075cab' // Blue color when focused
                        : isDark
                          ? '#fff' // White color for dark mode when unfocused
                          : 'black', // Black color for light mode when unfocused
                    },
                  ]}
                >
                  {tab.name}
                </Text>
              </TouchableOpacity>
            );
          })}

        </View>
      </View>

    </SafeAreaView>
  );
};

const getStyles = (isDark) => StyleSheet.create({
  noInternetContainer: {
    flex: 1,
    alignSelf: 'center',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',

  },
  bottomNavContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 10,
    paddingBottom: 2,
    // backgroundColor: '#ffffff',
    backgroundColor: isDark ? 'black' : 'white',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 10,
    paddingBottom: '20%',
    paddingTop: 5
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navText: {
    fontSize: 12,
    color: 'black',
    marginTop: 2,
  },
  noInternetEmoji: {
    fontSize: 20,
  },
  noInternetText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginVertical: 10,
  },
  noInternetSubtext: {
    fontSize: 14,
    color: '#757575',
    marginVertical: 10,
    textAlign: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: isDark ? "black" : "whitesmoke",
  },
  fullScreenLoader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  flatListContainer: {
    paddingBottom: '20%',
    // paddingHorizontal: 10,

  },
  company: {
    fontSize: 15,

    color: '#555',
    color: isDark ? "white" : "#000",
    textAlign: 'center',
    marginTop: 2,
    alignSelf: 'flex-start',
  },
  companyCount: {
    fontSize: 13,
    fontWeight: '400',
    color: isDark ? "white" : "black",
    // marginVertical: 3,
  },

  category: {
    fontSize: 15,
    color: isDark ? "gray" : "#777",
    marginTop: 2,
  },

  discountPrice: {
    textDecorationLine: 'line-through',
    marginLeft: 8,
    color: 'red',
    fontSize: 14,
  },
  loaderContainer: {
    backgroundColor: 'whitesmoke',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    flex: 1,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: 50, // adjust based on your input height
    left: 0,
    right: 0,
    backgroundColor: isDark ? '#2c2c2e' : 'white',

    borderColor: isDark ? '#2c2c2e' : '#ddd',
    borderWidth: 1,
    zIndex: 10,
  },
  suggestionItem: {
    padding: 10,
    borderBottomColor: isDark ? 'gray' : '#eee',
    borderBottomWidth: 1,
  },
  noProductsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // padding: 20,
  },
  noProductsText: {
    fontSize: 18,
    color: isDark ? "white" : "black",
    textAlign: 'center',
  },

  offer: {
    color: 'green',
    marginLeft: 8,
    fontWeight: '700',
    fontSize: 14,
  },
  icon: {
    opacity: 0.8,
    color: 'gray',
    marginRight: 10
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: isDark ? "black" : "whitesmoke",

  },

  searchContainer1: {
    flex: 1,
    padding: 10,
    alignSelf: 'center',
    backgroundColor: isDark ? 'black' : 'whitesmoke',
  },
  circle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    paddingHorizontal: 5,

    borderRadius: 8,

  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: isDark ? '#2c2c2e' : 'whitesmoke',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    height: 30,
    // marginHorizontal: 10,
    // paddingHorizontal: 10,
    color: isDark ? 'white' : 'black',
    backgroundColor: isDark ? '#2c2c2e' : 'whitesmoke',
    fontSize: 14,
    paddingTop: 0,
    paddingBottom: 0,
    lineHeight: 20,
  },

  searchIcon: {
    marginRight: 10,

  },
  card: {
    width: '100%',

    flexDirection: 'row', // Places image & content side by side
    backgroundColor: isDark ? "black" : "white",
    borderRadius: 8,
    marginBottom: 5,

    borderWidth: 1,
    borderColor: '#ddd',

  },

  productImageContainer: {
    flex: 1.2, // Shares space equally with cardContent
    maxWidth: 140, // Restricts width to avoid overflow
    alignSelf: 'center',
    backgroundColor: isDark ? "black" : "white",
  },

  productImage: {
    width: 120,
    height: 140,
    backgroundColor: '#fafafa',

    backgroundColor: isDark ? "black" : "#fafafa",
    resizeMode: 'contain',
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    alignSelf: 'center',

  },

  cardContent: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 10,
    marginVertical: 5,
    alignItems: 'flex-start',

  },

  title: {
    fontSize: 15,
    fontWeight: '500',
    color: isDark ? "white" : "#222",

  },

  description: {
    fontSize: 15,

    color: isDark ? "white" : "#666",
    marginTop: 4,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    fontSize: 15,
  },
  price: {
    fontSize: 15,

    color: isDark ? "white" : "black",
  },
  separator: {

    margin: 2,
    width: '98%',
    borderWidth: 0.5,
    borderColor: '#ddd',
  },

  productDetailsContainer: {
    marginTop: 10,

  },

  productDetailsText: {
    fontSize: 15,
    color: isDark ? "white" : "#075cab",
    fontWeight: '500',
  },
  filterContainer: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '80%',
    backgroundColor: isDark ? "black" : "#fff",

    zIndex: 100,
    elevation: 10,
    padding: 16,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },


  buttonWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    marginTop: -5
  },

  applyButton: {
    width: 80,
    paddingVertical: 6,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#075cab',

  },

  applyButtonText: {
    color: isDark ? "white" : "#075cab",
    fontWeight: '500',
    fontSize: 15,
  },
  loadMoreButton: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  loadMoreText: {
    color: isDark ? 'white' : '#075cab',
    fontWeight: 'bold',
  },

  suggestiontitle: {
    fontSize: 13,
    fontWeight: '400',
    color: isDark ? "white" : "black",
  },
  suggestionItem: {
    padding: 10,
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
  },

  clearButton: {
    width: 80,
    paddingVertical: 6,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#FF3B30',

  },

  clearButtonText: {
    color: isDark ? "white" : "#FF0000",
    fontWeight: '500',
    fontSize: 15,
  },

  dividerMain: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: isDark ? "#fff" : '#ccc',

    width: '100%',
  },


  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },

  checkbox: {
    width: 15,
    height: 15,
    // borderRadius: 6,
    borderWidth: 1,
    borderColor: 'gray',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  checkboxChecked: {
    backgroundColor: '#075cab',
  },

  checkboxLabel: {
    fontSize: 15,

    color: isDark ? "white" : "#333",

  },


});






export default AllproductsUserScreen
