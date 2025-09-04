package com.bmebharat.newapp

import android.os.Bundle
import android.view.View
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.updatePadding
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

    override fun getMainComponentName(): String = "NewApp"

    override fun createReactActivityDelegate(): ReactActivityDelegate =
        DefaultReactActivityDelegate(
            this,
            mainComponentName,
            DefaultNewArchitectureEntryPoint.fabricEnabled
        )

    override fun onCreate(savedInstanceState: Bundle?) {
        // Fix for react-native-screens ScreenFragment crash
        if (savedInstanceState != null) {
            savedInstanceState.remove("android:support:fragments")
        }

        super.onCreate(savedInstanceState)
        setupEdgeToEdge()
    }

    /**
     * Complete edge-to-edge implementation with ImagePicker fixes
     */
    private fun setupEdgeToEdge() {
        // 1. Allow content to extend under system bars
        WindowCompat.setDecorFitsSystemWindows(window, false)

        // 2. Handle system bars insets properly
        val rootView = findViewById<View>(android.R.id.content)
        ViewCompat.setOnApplyWindowInsetsListener(rootView) { view, windowInsets ->
            val insets = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() or
                        WindowInsetsCompat.Type.displayCutout()
            )

            // 3. Apply only bottom padding (navigation bar)
            view.updatePadding(
                bottom = insets.bottom
            )

            // 4. Return consumed insets to prevent UI overlap
            WindowInsetsCompat.CONSUMED
        }
    }

    /**
     * React Native callable method to temporarily disable edge-to-edge
     * (For fixing ImagePicker UI on Android 15+)
     */
    @ReactMethod
    fun setEdgeToEdge(enabled: Boolean) {
        runOnUiThread {
            WindowCompat.setDecorFitsSystemWindows(window, !enabled)

            // Force redraw if needed
            findViewById<View>(android.R.id.content).requestLayout()
        }
    }
}
