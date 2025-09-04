# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# Keep Razorpay classes
-keep class com.razorpay.** { *; }
-keep class * extends com.razorpay.** { *; }

# Keep required classes for reflection-based access
-keepattributes *Annotation*
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Prevent obfuscation of methods used in JNI (Native Code)
-keepclasseswithmembernames class * {
    native <methods>;
}

# Keep all classes that extend React Native modules
-keep public class com.facebook.react.** { *; }
-keep public class com.reactnativecommunity.** { *; }

# Keep classes needed for JSON serialization/deserialization
-keep class com.google.gson.** { *; }
-keep class com.fasterxml.jackson.** { *; }

# Prevent stripping of WebView-related classes
-keep class android.webkit.** { *; }

# Allow logging for debugging (remove in production if needed)
-dontwarn com.razorpay.**
-dontwarn android.webkit.**
