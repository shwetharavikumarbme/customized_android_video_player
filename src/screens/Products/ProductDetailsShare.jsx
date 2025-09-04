import React, { useEffect, useState, useRef, useCallback, useContext, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  FlatList,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Linking,
  Modal,
 
  Pressable,
  SafeAreaView,
  Dimensions,
  Share,
  Animated,
  BackHandler
} from 'react-native';
import Video from 'react-native-video';

import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import Icon3 from 'react-native-vector-icons/Entypo';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import default_image from '../../images/homepage/buliding.jpg'
import FastImage from 'react-native-fast-image';
import api from '../../apiClient';
import { UserContext } from '../../UserContext';
import { useTheme } from '../ThemeContext';
import ContactDetailsModal from '../../components/ContactDetailsModal';
import CustomVideoModal from '../../components/CustomVideoModal';
import ImagePreviewModal from '../../components/ImagePreviewModal';
import PdfPreviewCard from '../../components/PdfPreviewCard';
import fetchSignedUrls from '../../components/fetchSignedUrls';
const { width } = Dimensions.get('window'); // Get screen width for FlatList item sizing
const defaultImageUri = Image.resolveAssetSource(default_image).uri;


const ProductDetailsShare = ({ route }) => {
  const { product_id,company_id } = route.params;
const {userId}=useContext(UserContext)
  const scrollViewRef = useRef(null);
  const [product, setProduct] = useState(null);
  const [mediaUrls, setMediaUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
    const [ModalVisibleImage, setModalVisibleImage] = useState(false);
    const [selectedImageUrl, setSelectedImageUrl] = useState(null);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState(null);

  const [playingVideoIndex, setPlayingVideoIndex] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0); // Track current index for dots
  const flatListRef = useRef(null); // Ref for FlatList
const[relatedProducts,setRelatedProducts]=useState([])
const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);



        const {theme } = useTheme(); // get current theme and toggle function
      
        const isDark = theme === 'dark';
  
        const styles = useMemo(() => getStyles(isDark), [isDark]);

useEffect(() => {
  // Scroll to the top when navigating to a new product
  if (scrollViewRef.current) {
    scrollViewRef.current.scrollToOffset({ y: 0, animated: true });
  }
}, [product_id]);

const [expanded, setExpanded] = useState(false);




const toggleDescription = () => {
  setExpanded(!expanded);
};


  const navigation = useNavigation();

  const [modalVisible1, setModalVisible1] = useState(false);

  const actionSheetRef = useRef(null);
  useEffect(() => {
    if (modalVisible1) {
      actionSheetRef.current?.show();
    } else {
      actionSheetRef.current?.hide();
    }
  }, [modalVisible1]);



  const [isDropdownVisible, setDropdownVisible] = useState(false);

  const handleOptionClick = (option) => {
    if (option === 'Contact') {
      setModalVisible1(true);
    } else if (option === 'Share') {
      shareJob(product);
    }
    setDropdownVisible(false);
  };



let lastShareTime = 0;
  const shareJob = async (product) => {
            const now = Date.now();
  if (now - lastShareTime < 1000) return; // Prevent sharing within 1 second
  lastShareTime = now;

    try {
      const baseUrl = 'https://bmebharat.com/product/'; 
      const jobUrl = `${baseUrl}${product.company_id}/${product.product_id}`; // Include company_id
  
      const result = await Share.share({
        message: `Check out this product!\n${jobUrl}`,
      });
  
      if (result.action === Share.sharedAction) {
        // Optionally handle shared action
      } else if (result.action === Share.dismissedAction) {
        // Optionally handle dismissed action
      }
    } catch (error) {

    }
  };
  
  const [loadingMoreRelated, setLoadingMoreRelated] = useState(false);

  const fetchRelatedProducts = async (startKey = null) => {
    if (loadingMoreRelated) return;
    setLoadingMoreRelated(true);
  
    try {
      const requestBody = {
        command: "getRelatedProductsByProductId",
        product_id,
        limit: 3,
        ...(startKey ? { lastEvaluatedKey: startKey } : {}),
      };
  
      const res = await api.post('/getRelatedProductsByProductId', requestBody);
      const data = res.data;
      const newProducts = data.response || [];
  
      // Collect all image keys with product ID mapping
      const imageKeyMap = [];
  
      newProducts.forEach((product) => {
        if (product.images && product.images.length > 0) {
          product.images.forEach((key, index) => {
            imageKeyMap.push({
              id: `${product.product_id}_${index}`,
              fileKey: key,
            });
          });
        }
      });
  
      // Fetch all signed URLs
      const signedUrls = await fetchSignedUrls(imageKeyMap, 'id', 'fileKey');
  
      // Replace image keys with signed URLs
      newProducts.forEach((product) => {
        if (product.images && product.images.length > 0) {
          product.images = product.images.map((_, index) => {
            const url = signedUrls[`${product.product_id}_${index}`];
            return url || null;
          }).filter(Boolean); // Filter out nulls
        }
      });
  
      setRelatedProducts((prev) => [...prev, ...newProducts]);
      setLastEvaluatedKey(data.lastEvaluatedKey || null);
    } catch (error) {
      console.error("Error fetching related products:", error);
    } finally {
      setLoading(false);
      setLoadingMoreRelated(false);
    }
  };
    
    
    useEffect(() => {
      fetchRelatedProducts();
    }, []);
    


    const [errorMessage, setErrorMessage] = useState('');

  

  
  const fetchProductDetails = async () => {
    setLoading(true)
    try {
      const response = await api.post(`/getProduct`, {
       
         command: 'getProduct', product_id 
      });

      const data = await response.data;
 

      if (data.status === "success" && data.response) {
        setProduct(data.response);
        fetchMediaUrls(data.response);
        setErrorMessage(''); // Clear error if any
      } else {
        setProduct(null);
        setErrorMessage('This post was removed by the author');
      }
    } catch (error) {
      setProduct(null);
      setErrorMessage('This post was removed by the author');
    
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {

    fetchProductDetails(product_id)
  }, [product_id])
  useFocusEffect(
    React.useCallback(() => {
      // Pause video when screen loses focus
      setPaused(true);

      return () => {
        // Reset the paused state when screen is refocused if needed
        setPaused(true);
      };
    }, [])
  );

 
  const fetchMediaUrls = async (product) => {
    const mediaArray = [];
  
    const mediaItems = [];
  
    if (product.company_fileKey?.trim()) {
      mediaItems.push({ id: 'company', fileKey: product.company_fileKey });
    }
  
    (product.images || []).forEach((img, idx) =>
      mediaItems.push({ id: `img_${idx}`, fileKey: img, type: 'image' })
    );
  
    (product.videos || []).forEach((vid, idx) =>
      mediaItems.push({ id: `vid_${idx}`, fileKey: vid, type: 'video' })
    );
  
    (product.files || []).forEach((file, idx) =>
      mediaItems.push({ id: `file_${idx}`, fileKey: file, type: 'pdf' })
    );
  
    const signedUrls = await fetchSignedUrls(mediaItems, 'id', 'fileKey');
  
    for (const item of mediaItems) {
      const url = signedUrls[item.id];
      if (!url) continue;
  
      if (item.id === 'company') {
        // Optionally handle this separately if needed
        continue;
      }
  
      mediaArray.push({
        type: item.type,
        url,
      });
    }
  
    setMediaUrls(mediaArray);
  };
  

  const getSlicedTitle = (title) => {
    const maxLength = 15;
    if (title.length > maxLength) {
      return title.slice(0, maxLength).trim() + '...';
    }
    return title;
  };
  




  const openModal = (item) => {
    if (item.type === 'image') {
      setSelectedImageUrl(item.url);
      setModalVisibleImage(true);
    } else if (item.type === 'video') {
      setSelectedVideoUrl(item.url);
      setModalVisible(true);
    }
  };
  

  const [paused, setPaused] = useState(true); // State to track if the video is paused


  
  


const pdfFiles = mediaUrls.filter((item) => item.type === "pdf");
const renderPDFLinks = () => {
  return pdfFiles.length > 0 ? (
    <PdfPreviewCard
      resumeUrl={pdfFiles[0].url}
      resumeKey={pdfFiles[0].key || pdfFiles[0].url?.split('/').pop()} // Fallback if key isn't available
    />
  ) : null;
};

const loadMoreProducts = () => {
  if (lastEvaluatedKey) {
    fetchRelatedProducts(lastEvaluatedKey);
  }
};

const renderRelatedProductItem = ({ item }) => (
  <TouchableOpacity
  onPress={() => navigation.navigate('ProductRelatedDetails', { product_id: item.product_id,company_id: item.company_id })}
    style={styles.product}
    activeOpacity={1}
  >
    <View style={styles.productContainer}>
      <Image
        source={{ uri: item.images?.length ? item.images[0] : defaultImageUri }}
        style={styles.productImage}
      />
      <View style={styles.productDetails}>
      <Text numberOfLines={1} style={styles.productTitle}>
  {getSlicedTitle(item.title)}
</Text>

   <Text style={styles.productPrice}>₹ {item.price|| "Contact Seller"}</Text>


        <Text numberOfLines={1} style={styles.descriptionproduct}>
        {getSlicedTitle(item.description)}
</Text>
      </View>
    </View>
  </TouchableOpacity>
);
const filteredMedia = mediaUrls.filter(item => item.type !== "pdf");

const [isScrolling, setIsScrolling] = useState(false);

const animatedOpacity = useRef(new Animated.Value(1)).current;


const renderPagination = () => {
  if (filteredMedia.length === 0) return null;

  return (
    <View style={styles.paginationContainer}>
      {filteredMedia.map((_, index) => (
        <Animated.View
          key={index}
          style={[
            styles.paginationDot,
            index === currentIndex
              ? { ...styles.activeDot, opacity: animatedOpacity }
              : styles.inactiveDot,
          ]}
        />
      ))}
    </View>
  );
};


useEffect(() => {
  if (filteredMedia.length === 0 || isScrolling) return;

  const interval = setInterval(() => {
    setIsAutoSliding(true); // Ensure auto-sliding state is active
    setCurrentIndex((prevIndex) => {
      const nextIndex = (prevIndex + 1) % filteredMedia.length;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      return nextIndex;
    });
  }, 2000);

  return () => clearInterval(interval);
}, [filteredMedia, isScrolling]);

useEffect(() => {
  if (!isAutoSliding) return; // Only animate when auto-sliding

  Animated.sequence([
    Animated.timing(animatedOpacity, {
      toValue: 0.5,
      duration: 200,
      useNativeDriver: true,
    }),
    Animated.timing(animatedOpacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }),
  ]).start();
}, [currentIndex, isAutoSliding]); // De
useFocusEffect(
  useCallback(() => {
    return () => setDropdownVisible(false); // Close dropdown when screen loses focus
  }, [])
);
const scrollTimeout = useRef(null); // Store timeout reference
const [isAutoSliding, setIsAutoSliding] = useState(true);
const handleScroll = useCallback(
  (event) => {
    setIsScrolling(true);
    setIsAutoSliding(false); // Stop auto-sliding when the user manually scrolls

    const offsetX = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(offsetX / width);

    if (!isNaN(newIndex) && newIndex !== currentIndex) {
      setCurrentIndex(newIndex);
      setPlayingVideoIndex(newIndex);
      setPaused(true);
    }

    // Clear previous timeout before setting a new one
    if (scrollTimeout.current) {
      clearTimeout(scrollTimeout.current);
    }

    scrollTimeout.current = setTimeout(() => {
      setIsScrolling(false);
      setIsAutoSliding(true); // Resume auto-sliding
    }, 1000);
  },
  [currentIndex, width]
);


  const handleBackPress = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Products' }],
    });
    return true; // Prevent default behavior
  };

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);

    return () => backHandler.remove(); // Cleanup on unmount
  }, []);


  const handleNavigate = (company_id) => {
    navigation.navigate('CompanyDetailsPage', { userId: company_id });
  };
  

   const videoRef = useRef(null);
  
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
  
    







    
  
  

  return (
        <>
{loading ? (
  <View style={styles.noResultContainer}>
    <ActivityIndicator size="large" color={isDark?"white":"#075cab"}  />
  </View>
) : errorMessage ? (
  <View style={{flex:1,
 backgroundColor:isDark?"black":"white",
}}>
  <TouchableOpacity 
      style={styles.backButton}  
      onPress={handleBackPress}
    >
      <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"} />
    </TouchableOpacity>
  <View style={styles.noResultContainer}>

    <Text style={{ fontSize: 16,     color: isDark?"white":"black",textAlign: 'center', marginTop: 10 }}>
      {errorMessage}
    </Text>
  </View>
  </View>

) : (

    <SafeAreaView style={{ flex: 1,backgroundColor:isDark?"black":"white"}}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor:isDark?"black":"white",padding:10}}>
            <TouchableOpacity 
  style={styles.backButton}  
  onPress={handleBackPress}
>
  <Icon name="arrow-left" size={24} color={isDark?"white":"#075cab"} />
</TouchableOpacity>
              <TouchableOpacity onPress={() => handleOptionClick('Share')} style={styles.dropdownItem}>
                  <Icon name="share-variant" size={17} color={isDark?"white":"#075cab"} style={styles.icon} />
                  <Text style={styles.dropdownText}>Share</Text>
                </TouchableOpacity>
            </View>
  
            {isDropdownVisible && (
              <Pressable style={styles.dropdownContainer1} onPress={() => setModalVisible(false)}>

  
                <TouchableOpacity onPress={() => handleOptionClick('Share')} style={styles.dropdownItem}>
                  <Icon name="share-variant" size={20} color={isDark?"white":"#075cab"} style={styles.icon} />
                  <Text style={styles.dropdownText}>Share</Text>
                </TouchableOpacity>
              </Pressable>
            )}

                <View style={styles.dividerMain} />
            <View style={[styles.container]}>
    {filteredMedia.length > 0  ? (
  <FlatList
    showsVerticalScrollIndicator={false}
    ref={scrollViewRef}
    style={{backgroundColor:isDark?"black":"white",padding:10}}
    contentContainerStyle={{ paddingBottom: '20%' ,backgroundColor:isDark?"black":"white"}}
    onScrollBeginDrag={() => setDropdownVisible(false)}
    ListHeaderComponent={
      <>
        {/* Header Section */}
        <View style={styles.rowtitle}>
          <Text style={styles.title}>{product?.title}</Text>
          <Text style={styles.subcategory}>{product?.category}</Text>
        </View>

        {/* Description Section */}
        <TouchableOpacity onPress={toggleDescription} activeOpacity={1}>
          <Text style={styles.description}>
            {expanded ? product?.description : `${product?.description.slice(0, 200)}...`}
          </Text>
        </TouchableOpacity>

        {/* "Read More" Button */}
        {!expanded && product.description.length > 200 && (
          <TouchableOpacity onPress={toggleDescription} activeOpacity={1} style={{ marginTop: 0 }}>
            <Text style={styles.readMore}>Read more</Text>
          </TouchableOpacity>
        )}

        <View style={{marginHorizontal: -10}}>
        <FlatList
          ref={flatListRef}
          data={filteredMedia}
          keyExtractor={(item, index) => item.id ? `${item.id}-${index}` : index.toString()}
          horizontal
          pagingEnabled
          style={{backgroundColor:isDark?"black":"white",}}
          snapToAlignment="center"
          snapToInterval={width}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          getItemLayout={(data, index) => ({
            length: width,
            offset: width * index,
            index,
          })}
          renderItem={({ item, index }) => (
            <View style={[styles.mediaWrapper, {width: width}]}>

              <TouchableOpacity
                onPress={() => openModal(item)}
                activeOpacity={1}
                style={styles.mediaTouchable}
              >
                {item.type === 'image' ? (
                  <FastImage
                    source={{ uri: item.url }}
                    style={[styles.media, {marginHorizontal: 10}]} // Add horizontal margin here
                    resizeMode={FastImage.resizeMode.contain}
                  />
                ) : item.type === 'video' ? (
                  <View style={styles.videoContainer}>
                    <Video
                      source={{ uri: item.url }}
                      style={[styles.media, {marginHorizontal: 10}]} // Add horizontal margin here
                      resizeMode="contain"
                      repeat
                      muted={playingVideoIndex !== index}
                      paused
                    />
                  </View>
                ) : null}
              </TouchableOpacity>

              {item.type === 'video' && (
                <TouchableOpacity
                  style={styles.playPauseIconContainer}
                  onPress={() => openModal(item)}
                >
                  <Icon
                    name={paused ? 'play-circle' : 'pause-circle'}
                    size={10}
                    color="white"
                    style={styles.playPauseIcon}
                  />
                </TouchableOpacity>
              )}
            </View>
          )}
        />
                  </View>

        {renderPagination()}

        {/* Product Info Section */}
        <View style={styles.cardContent}>
          <View style={styles.containerprofile}>
            <View style={styles.infoContainer}>
              <TouchableOpacity onPress={() => handleNavigate(product.company_id)} style={{ alignSelf: 'flex-start' }}>
                <Text style={styles.company}>{product?.company_name.trim()}</Text>
              </TouchableOpacity>
            </View>
          </View>
          {product.price?.toString().trim() && (
            <Text style={styles.productPrice1}>₹ {product.price.toString().trim()}</Text>
          )}
        </View>

        {/* Accessories */}
        {product.accessories && (
          <Text style={styles.specificationsTitle}>{product.accessories.trim()}</Text>
        )}

        {/* Specifications */}
        <Text style={styles.specificationsTitle}>Specifications</Text>
        <View style={styles.productCard}>
          <View style={styles.section}>
            {Object.values(product.specifications || {}).some(value => value?.toString().trim()) ? (
              <View style={styles.specificationsContainer}>
                <View style={styles.table}>
                  {[
                    ["model_name", "Model name"],
                    ["types", "Type"],
                    ["brand", "Brand"],
                    ["application", "Application"],
                    ["operation_mode", "Operation mode"],
                    ["country_of_origin", "Country of origin"],
                    ["regulatory_and_compliance", "Regulatory & Compliance"],
                    ["certifications", "Certifications"],
                    ["power_supply", "Power supply"],
                    ["warranty", "Warranty"],
                    ["dimensions", "Dimensions"],
                    ["weight", "Weight"],
                    ["package_contents", "Package contents"],
                    ["after_sales_service", "After sales service"],
                  ]
                    .filter(([key]) => product.specifications[key]?.toString().trim())
                    .map(([key, label], index) => (
                      <View
                        key={index}
                        style={[
                          styles.row,
                          index % 2 === 0 ? styles.evenRow : styles.oddRow
                        ]}
                      >
                        <View style={styles.cellKeyContainer}>
                          <Text style={styles.cellKey}>{label}</Text>
                        </View>
                        <Text style={styles.colon}>:</Text>
                        <View style={styles.cellValueContainer}>
                          <Text style={styles.cellValue}>
                            {product.specifications[key]?.toString().trim()}
                          </Text>
                        </View>
                      </View>
                    ))}
                </View>
              </View>
            ) : null}
          </View>
        </View>
      </>
    }
    ListFooterComponent={
      <>
        {renderPDFLinks()}

        {/* Contact Supplier */}
          {userId !== company_id && (
       <TouchableOpacity style={{ alignSelf: 'center' }} onPress={() => {actionSheetRef.current?.show()
       }} activeOpacity={1}>
         <Text style={styles.contact}>Contact supplier</Text>
       </TouchableOpacity>
     )}

     <ContactDetailsModal
   actionSheetRef={actionSheetRef}

  targetUserId={company_id}
  isDark={isDark}
/>



        <View style={styles.divider} />

        {/* Related Products */}
        {relatedProducts?.length > 0 && (
          <View>
            <Text style={styles.relatedProducts}>Related Products</Text>
            <FlatList
              data={relatedProducts}
              keyExtractor={(item, index) => item.product_id ? `${item.product_id}-${index}` : index.toString()}
              renderItem={renderRelatedProductItem}
              onEndReached={loadMoreProducts}
              onEndReachedThreshold={0.5}
              horizontal
              contentContainerStyle={{ paddingBottom: '5%' }}
              showsHorizontalScrollIndicator={false}
              ListFooterComponent={
  loadingMoreRelated ? (
    <View style={{ justifyContent: 'center', alignItems: 'center', flex:1,width:100}}>
      <ActivityIndicator size="small" color="#075cab" />
    </View>
  ) : null
}
            />
          </View>
        )}

        {/* Disclaimer */}
        <View style={styles.containerDisclaimer}>
          <Text style={styles.titleDisclaimer}>Disclaimer</Text>

          {[
            "All transactions, negotiations, and communications between buyers and sellers are conducted independently without BME Bharat's involvement.",
            "BME Bharat does not guarantee the quality, performance, authenticity, or availability of any products or services listed on the platform.",
            "The platform is not responsible for any disputes related to product guarantee, warranty, delivery, returns, or servicing.",
            "Users are advised to verify all company details, certifications, and product claims before making any purchase or entering into agreements.",
            "BME Bharat does not endorse or certify any of the listed companies or their offerings unless explicitly stated.",
            "By using the platform, users agree that BME Bharat shall be held harmless in case of any disagreements, misunderstandings, or damages arising from user interactions.",
          ].map((text, index) => (
            <View key={index} style={styles.rowDisclaimer}>
              <Icon3 name="dot-single" size={24} style={styles.dotIcon} />
              <Text style={styles.text}>{text}</Text>
            </View>
          ))}
        </View>
      </>
    }
  />

) : null}

    </View>

    <ImagePreviewModal
        isVisible={ModalVisibleImage}
        onClose={() => setModalVisibleImage(false)}
        imageUrl={selectedImageUrl}

        isDark={false}
      />


    <CustomVideoModal
  visible={modalVisible}
  videoUrl={selectedVideoUrl }
  onClose={() => setModalVisible(false)}
/>




  </SafeAreaView>
)}
  </>
  );
  
  
};


const getStyles = (isDark) => StyleSheet.create({
  container:
   {
     flex: 1, 
     backgroundColor:isDark?"black":"white", 
 
   
    },

  rowproduct:{
    justifyContent: 'space-between', // Ensures even spacing between columns

  },
     dividerMain: {
  height: StyleSheet.hairlineWidth, // Thinnest visible line on the device
  backgroundColor: isDark?"#fff":'#ccc',          // Softer gray for a cleaner look
  // marginVertical: 8,                // Optional: tweak spacing as needed
  width: '100%',                    // Ensures it spans full width
},



  media: {
    width: width - 20, // Subtract the padding
    height: '100%',
    backgroundColor: isDark ? "black" : "white",
  },
  videoContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: isDark ? "black" : "white",
  },
  mediaWrapper: {
    width: width , // full width minus left & right gap (10px each)
    height: width ,
  
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: isDark ? "black" : "white",
  },
subscribePadding: {
  justifyContent: 'center',
  alignItems: 'center',
  paddingVertical: 40,
},


mediaTouchable: {
  width: width,
  height: width,

},
  divider: {
    borderBottomWidth: 0.2,
    borderBottomColor: "#ccc",
    marginVertical: 10,
  },
  containerDisclaimer: {
backgroundColor:isDark?"black":"white",
    borderColor: '#d3d3d3', // light smoke border
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    elevation: 2, // adds subtle shadow on Android
    shadowColor: '#000', // for iOS shadow
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
  
  },
  titleDisclaimer: {
    fontWeight: '500',
    fontSize: 15,
    marginBottom: 10,

    color: isDark?"white":"#333",
  },
text: {
  flex: 1,
  fontSize: 13,
  lineHeight: 15,
  color: isDark?"white":"black",
  fontWeight: '300',
},
  centeredText: {
  fontSize: 14,
  color: isDark?"white":"black",
  fontWeight: '500',
  textAlign: 'center',
  paddingVertical: 10,
},
rowDisclaimer: {
  flexDirection: 'row',
  alignItems: 'flex-start',
  marginBottom: 5,
  
},
dotIcon: {
  marginTop: -3,
  marginRight: 5,
  color: isDark?"white":"black",

},
  playPauseIconContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -20 }, { translateY: -20 }],
    zIndex: 1,
  
    borderRadius: 20,
  },
  playPauseIcon: {
    fontSize: 40,
  
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,  // Makes the image circular
    marginRight: 10,   // Adds spacing between image and text
  },
  imageContainer:{
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },

  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },
  backButton:{
// padding:10
  },
  relatedProducts:{
    fontSize: 15,
    fontWeight: '500',


color: isDark?"white":"#075cab",


marginBottom:10
  },
  readMore:{
    color: "gray", marginTop: -10, fontWeight: "400",marginBottom:15,fontSize:13
  },

  cardContent: {
    paddingVertical: 10,
    backgroundColor:isDark?"black":"white",

  
  },
  descriptionproduct:{
    color: isDark?"white":"black",

fontSize:15,

textAlign:'justify'
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 4,

    color: isDark?"white":"#333",

  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 10,
  },
  product: {
    flex: 1,

backgroundColor:isDark?"black":"white",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
   margin:3,
    overflow: 'hidden',
  },
  productContainer: {
    padding: 15,
    alignItems: 'flex-start',
  },
    noResultContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',

 backgroundColor:isDark?"black":"white",

    },
  productImage: {
    width: 150,
    height: 150,
    resizeMode: 'contain',
    marginBottom: 5,
  },
  productDetails: {
    alignItems: 'flex-start',
  },
  productTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: isDark?"white":"black",
    textAlign: 'flex-start',
    marginBottom: 5,
  },
  productPrice: {
    fontSize: 15,
  
    color: isDark?"white":"#075cab",
    marginBottom: 5,

  },
  productPrice1: {
    fontSize: 15,
  
    color: isDark?"white":"#075cab",
    marginBottom: 5,

  },
  buyButton: {
   
    backgroundColor:isDark?"black":"#FFA41C",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 6,
    marginTop: 5,
  },

  description: {
    fontSize: 15,
    color: isDark?"white":"black",

    marginBottom: 10,
    lineHeight:20,

 
  },
  specifications:{
    fontSize: 16,
    color: isDark?"white":"black",
    marginBottom: 20,

    fontWeight:'500',
  },
  semicolon: {
  fontSize: 20, // Adjust size to your preference
  color: isDark?"white":"black",
  
},

rowtitle: {

flexWrap: 'wrap',
alignItems: 'flex-start',
marginBottom: 10,

},
priceRow: {
flexDirection: 'row',
alignItems: 'center',
// marginLeft:2,

},
company:{
fontSize: 15,
color: isDark?"white":"black",
fontWeight:'500'


},
containerprofile: {
  flexDirection: 'row',  // Aligns items in a row (Image left, text right)
  alignItems: 'center',   // Align items in the center vertically
// marginTop:10,
marginBottom:10,

},
infoContainer: {
  flex: 1,           // Takes remaining space
},
companyCategory: {
fontSize: 13,

color: isDark?"white":"gray",
fontWeight: '400',
},
subcategory: {
fontSize: 13,
// color: '#777',
color: isDark?"white":"#777",
fontWeight: '300',
},
discountPrice: {
fontSize: 16,
color: 'gray',
textDecorationLine: 'line-through',
marginLeft: 8,
},
price:{
fontSize: 15,
color: 'black',
fontWeight: '400',
},
offer: {
fontSize: 16,
color: 'green',
marginLeft: 8,
fontWeight: '400',
},

  paginationDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    margin: 5,
    backgroundColor: '#ccc', // Inactive dot color
  },
  activeDot: {
    backgroundColor: '#075cab', // Active dot color
  },
  inactiveDot: {
    backgroundColor: '#ccc', // Inactive dot color
  },

  dropdownContainer1: {
    position: 'absolute',
    top: 45,
    right: 19,
    backgroundColor: 'white',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 10,
    elevation: 5,
    zIndex: 1,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',

  },
  icon: {
    marginRight: 5,
  },
  dropdownText: {
    fontSize: 15,
    fontWeight:"500",
    color:isDark?"white":"#075cab"
  },


  contact: {
    fontSize: 15,
    fontWeight:'500',
    color: isDark?"white":"#075cab",
    textDecorationLine: 'underline',
    marginVertical: 15,
    textAlign:'center'
  },
  

  
 



  pdfContainer1: {
    padding: 10,
    borderRadius: 8,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
 width: width - 0, 
 height: 250
    
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf:'center'
  },
  pdfContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  pdfText: {
    fontSize: 16, // Match icon size
    color: isDark?"white":"#075cab",
    textDecorationLine: 'underline',
    textDecorationStyle: 'solid',
    textDecorationColor: '#075cab',
    marginLeft: 0, // Space between icon and text
  },
  fullMedia: { width: '90%', height: '90%', resizeMode: 'contain' },
  closeButton: {
    position: 'absolute',
    top: 30,
    right: 10,
    zIndex: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 10,
    borderRadius: 20,
  },
  closeText: { fontSize: 20, color: 'white' },
  productCard: {
backgroundColor:isDark?"black":"white",
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 0,
  },
  specificationsContainer: {
    marginTop: 0,
    backgroundColor:isDark?"black":"whitesmoke",
  },
  specificationsTitle: {
  
    color: isDark?"white":"#0F1111",

    marginBottom: 12,
    fontSize: 15,
    fontWeight: '500',
   
  },
  table: {
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor:isDark?"black":"whitesmoke",

  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor:isDark?"black":"whitesmoke",

  },
evenRow: {
  backgroundColor: isDark ? '#1a1a1a' : '#F7F7F7', // Dark gray for dark mode, light gray for light mode
},
oddRow: {
  backgroundColor: isDark ? '#000000' : '#FFFFFF', // Black for dark mode, white for light mode
},
  cellKeyContainer: {
    flex: 4, // 30% width
    paddingRight: 10,
  },
  cellKey: {
    fontSize: 15,
    color: isDark?"white":"black",

    fontWeight: '500',
  },
  cellValueContainer: {
    flex: 7, // 70% width
    paddingLeft: 10,
  },
  cellValue: {
    fontSize: 15,
    color: isDark?"white":"black",

    fontWeight: '400',
    textAlignVertical:'top'
  },
  colon:{
    width: 20, // Fixed width for the colon
    textAlign: 'center', // Center the colon
    color: isDark?"white":"black",

    fontWeight: '500',
    fontSize: 15,
    alignSelf:'flex-start',
  },

});



export default ProductDetailsShare

