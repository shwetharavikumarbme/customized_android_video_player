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
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';


import apiClient from '../../apiClient';
import { useDispatch, useSelector } from 'react-redux';

import { useTheme } from '../ThemeContext';
import { setServices } from '../../ServiceSlice';
import fetchSignedUrls from '../../components/fetchSignedUrls';
import { highlightText } from '../../components/Utils';
import { NetworkContext } from '../../components/NetworkContext';
import NetworkStatusBanner from '../../components/NetworkStatusBanner';

const AllServicesScreen = () => {

      const { isConnected } = useContext(NetworkContext);


      const [pendingSearchQuery, setPendingSearchQuery] = useState('');
 


        const {theme } = useTheme(); // get current theme and toggle function
      
        const isDark = theme === 'dark';
     
        const styles = useMemo(() => getStyles(isDark), [isDark]);


    const services = useSelector(state => state.service.services);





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

   
      
  
      const flatListRef = useRef(null);
      const scrollOffsetY = useRef(0);
  
    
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
        command: "getAllServices",
        limit: 5,
        ...(lastKey && { lastEvaluatedKey: lastKey }),
      };


      const res = await apiClient.post('/getAllServices', requestData);

      const newProducts = res?.data?.response || [];
      const newLastKey = res.data.lastEvaluatedKey || null;

      // Update products in Redux store
      let updatedProducts;
      if (isRefresh) {
        updatedProducts = newProducts;

      } else if (lastKey) {
        updatedProducts = [...services, ...newProducts].reduce((acc, current) => {
          const exists = acc.find(item => item.service_id === current.service_id);
          return exists ? acc : acc.concat([current]);
        }, []);

      } else {
        updatedProducts = newProducts;

      }

      dispatch(setServices(updatedProducts));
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
    

    


    
  
    const dispatch = useDispatch();


    const fetchProductImageUrls= async (services) => {
    
      const cachedUrls = await AsyncStorage.getItem('cachedServicesImages');
      const parsedCachedUrls = cachedUrls ? JSON.parse(cachedUrls) : {};
    
      // Prepare items that are not in the cache
      const uncachedItems = services
        .filter(p => p.images?.[0] && !parsedCachedUrls[p.service_id])
        .map(p => ({
          service_id: p.service_id,
          fileKey: p.images[0], // First image
        }));
    
      // Fetch signed URLs only for uncached items
      const newUrls = await fetchSignedUrls(uncachedItems, 'service_id', 'fileKey');
    
      // Merge cached and newly fetched URLs
      const combinedUrls = { ...parsedCachedUrls, ...newUrls };
    
      // Update cache
      await AsyncStorage.setItem('cachedServicesImages', JSON.stringify(combinedUrls));
    
      // Update state
      setImageUrls(prevUrls => ({ ...prevUrls, ...combinedUrls }));
    };


      useEffect(() => {
        if (services.length ) {
          fetchProductImageUrls(services);
        }
      }, [services,]);
    

   

      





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
        command: "searchServices",
        searchQuery: text.trim(),
        categories: categories.length > 0 ? categories : undefined,
      };
  
      const res = await apiClient.post('/searchServices', requestData);

const jobs = res.data.response || [];
const count = res.data.count || jobs.length;
      setSearchResults(jobs);
      setSearchCount(count);
  

  
      fetchProductImageUrls(searchResults);
    } catch (error) {
    //   console.error("Search failed", error);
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
     dispatch(setServices([]));
 
     // Force full refresh with larger limit
     await fetchProducts(null);
 
     isRefreshingRef.current = false;
   };
    


  useEffect(() => {

    fetchProducts(); // Fetch on mount

  }, []);



    const handleAddProduct = (product) => {
        if (!isConnected) return;
        setTimeout(() => {
            navigation.navigate('ServicesDetailsScreen', { service_id: product.service_id, company_id: product.company_id });

        }, 300);
    };

   
        
    const renderItem = ({ item, index }) => {
      // Get the currently selected categories
      const selectedCategoryNames = Object.keys(selectedCategories)
        .filter(key => selectedCategories[key]);
      
      // Check if any categories are selected
      const hasCategoryFilter = selectedCategoryNames.length > 0;
    
      return (
        <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={() => handleAddProduct(item)}>
          <View style={styles.productImageContainer}>
            {imageUrls[item.service_id] ? (
              <Image source={{ uri: imageUrls[item.service_id] }} style={styles.productImage} />
            ) : (
              <View style={styles.productImagePlaceholder} />
            )}
          </View>
    
          <View style={styles.cardContent}>
            <View>
              <Text numberOfLines={1} style={styles.title}>
                {searchQuery ? highlightText(item.title || ' ', searchQuery) : item.title || ' '}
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
                     <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                          <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"}  />
                        </TouchableOpacity>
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
                    <Icon name="filter-variant" size={24} color={isDark?"white":"#075cab"}   />
                </TouchableOpacity>
            </View>

     

            <View style={styles.dividerMain} />
                 <>
    {initialLoading && (
            <View style={styles.fullScreenLoader}>
              <ActivityIndicator size="large" color={isDark ? "white" : "#075cab"} />
            </View>
          )}
         {!initialLoading && (
                   <FlatList
       
                     data={searchQuery.trim() !== '' || Object.keys(selectedCategories).length > 0
                       ? searchResults
                       : services}
       
                     renderItem={renderItem}
                     ref={flatListRef}
                     style={styles.scrollView}
                     onScroll={handleScroll}
                     onScrollBeginDrag={() => {
                       Keyboard.dismiss()
                     }}
                     keyboardShouldPersistTaps="handled"
                     keyExtractor={(item, index) => `${item.service_id}-${index}`}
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
                           <Text style={styles.companyCount}>{searchCount} service found</Text>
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

                        <Text style={{ color: 'gray' }}>Select Category:</Text>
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

                      </View>

        </SafeAreaView>
    );
};
const getStyles = (isDark) =>  StyleSheet.create({


  scrollView: {
    flex: 1,
    paddingHorizontal: 10,
    paddingBottom: '20%',
    paddingTop:5
  },


    container: {
        flex: 1,
        backgroundColor:isDark?"black":"whitesmoke",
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
        color: isDark?"white":"#000",
        textAlign: 'center',
        marginTop: 2,
        alignSelf: 'flex-start',
    },
    companyCount: {
        fontSize: 13,
        fontWeight: '400',
        color: isDark?"white":"black",
        // marginVertical: 3,
    },

    category: {
        fontSize: 15,
        color: isDark?"gray":"#777",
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
    
    noProductsContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        // padding: 20,
    },
    noProductsText: {
        fontSize: 18,
        color: isDark?"white":"black",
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
  marginRight:10
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
paddingHorizontal:10,
        backgroundColor:isDark?"black":"whitesmoke",

    },
   backButton:{
      // padding: 10,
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
        // paddingVertical: 10,
        paddingHorizontal: 5,
        // marginTop: 10,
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
        // height: 200,
        flexDirection: 'row', // Places image & content side by side
        backgroundColor:isDark?"black":"white",
        borderRadius: 8,
        marginBottom: 5,
        // shadowColor: '#000',
        // shadowOpacity: 0.1,
        // shadowRadius: 6,
        // shadowOffset: { width: 0, height: 4 },
        // elevation: 5,
        borderWidth: 1,
        borderColor: '#ddd',
        
    },

    productImageContainer: {
        flex: 1.2, // Shares space equally with cardContent
        maxWidth: 140, // Restricts width to avoid overflow
        alignSelf: 'center',
        backgroundColor:isDark?"black":"white",
    },

    productImage: {
        width: 120,
        height: 140, // Ensures it fills the container
        backgroundColor: '#fafafa',

        backgroundColor:isDark?"black":"#fafafa",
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
        color: isDark?"white":"#222",

    },

    description: {
        fontSize: 15,
  
        color: isDark?"white":"#666",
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
 
        color: isDark?"white":"black",
    },
    separator: {

        margin: 2,
        width: '98%',
        borderWidth: 0.5,
        borderColor: '#ddd',
    },

    productDetailsContainer: {
        marginTop: 5,

    },

    productDetailsText: {
        fontSize: 15,
        color: isDark?"white":"#075cab",
        fontWeight: '500',
    },
    filterContainer: {
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        width: '80%',
        backgroundColor:isDark?"black":"#fff",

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
        // borderWidth: 1,
        // backgroundColor: '#075cab',
        // elevation: 2,
        // shadowColor: '#000',
        // shadowOpacity: 0.1,
        // shadowRadius: 6,
        // shadowOffset: { width: 0, height: 3 },
    },

    applyButtonText: {
        color: isDark?"white":"#075cab",
        fontWeight: '500',
        fontSize: 15,
    },
    loadMoreButton: {
        paddingVertical: 10,
        alignItems: 'center',
      },
      loadMoreText: {
        color: isDark?'white':'#075cab',
        fontWeight: 'bold',
      },
      
        suggestiontitle:{
          fontSize: 13,
          fontWeight: '400',
          color: isDark?"white":"black",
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
        // borderWidth: 1,
        // backgroundColor: 'white',
        // elevation: 2,
        // shadowColor: '#000',
        // shadowOpacity: 0.1,
        // shadowRadius: 6,
        // shadowOffset: { width: 0, height: 3 },
    },

    clearButtonText: {
        color: isDark?"white":"#FF0000",
        fontWeight: '500',
        fontSize: 15,
    },

    dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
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

        color: isDark?"white":"#333",

    },


});







export default AllServicesScreen
