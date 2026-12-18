# RayNeo X3 / X-Series — Verified Android ARDK Patterns

## 1. Gradle Setup (`app/build.gradle.kts`)

Place the official RayNeo ARDK `.aar` files downloaded from `https://open.rayneo.com/` inside `app/libs/`.

```kotlin
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.glasslab.rayneo.starter"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.glasslab.rayneo.starter"
        minSdk = 31
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"

        ndk {
            abiFilters += listOf("arm64-v8a")
        }
    }

    buildFeatures {
        viewBinding = true
    }
}

dependencies {
    implementation(fileTree(mapOf("dir" to "libs", "include" to listOf("*.aar", "*.jar"))))
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.6")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
}
```

## 2. Binocular Mirrored Activity + `TempleAction` Pattern

When RayNeo ARDK `.aar` is linked, extend `BaseMirrorActivity<ActivityMainBinding>()` and observe `templeActionViewModel.state`:

```kotlin
package com.glasslab.rayneo.starter

import android.os.Bundle
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import com.ffalcon.mercury.android.sdk.touch.TempleAction
import com.ffalcon.mercury.android.sdk.ui.activity.BaseMirrorActivity
import com.glasslab.rayneo.starter.databinding.ActivityMainBinding
import kotlinx.coroutines.launch

class MainActivity : BaseMirrorActivity<ActivityMainBinding>() {

    private val slides = listOf(
        "1/3 · RayNeo X3 HUD\nSlide temple forward/back to navigate.",
        "2/3 · Optical Rule\nUse #000000 background and keep APL <= 40%.",
        "3/3 · Input Rule\nTap temple to confirm, double-tap to exit."
    )
    private var currentIndex = 0

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        renderSlide()

        lifecycleScope.launch {
            repeatOnLifecycle(Lifecycle.State.RESUMED) {
                templeActionViewModel.state.collect { action ->
                    when (action) {
                        is TempleAction.SlideForward -> {
                            currentIndex = (currentIndex + 1) % slides.size
                            renderSlide()
                        }
                        is TempleAction.SlideBackward -> {
                            currentIndex = (currentIndex - 1 + slides.size) % slides.size
                            renderSlide()
                        }
                        is TempleAction.Click -> {
                            // Trigger primary action for focused item
                            mBindingPair.updateView {
                                tvStatus.text = "CONFIRMED · ITEM ${currentIndex + 1}"
                            }
                        }
                        is TempleAction.DoubleClick -> finish()
                        else -> Unit
                    }
                }
            }
        }
    }

    private fun renderSlide() {
        mBindingPair.updateView {
            tvTitle.text = "GLASSLAB RAYNEO HUD"
            tvBody.text = slides[currentIndex]
            tvStatus.text = "SLIDE ${currentIndex + 1}/${slides.size}"
        }
    }
}
```

> **Key ARDK Rule**: Always mutate UI through `mBindingPair.updateView { ... }` so both left and right eye view trees stay 100% synchronized!

## 3. Optical Waveguide Safe Layout (`res/layout/activity_main.xml`)

- Root background MUST be `#000000` (transparent on waveguide).
- Use `>= 20sp` high-contrast text and generous `24dp` safe margins away from optical edges.

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#000000"
    android:gravity="center_vertical"
    android:orientation="vertical"
    android:padding="28dp">

    <TextView
        android:id="@+id/tvTitle"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="GLASSLAB RAYNEO HUD"
        android:textColor="#38BDF8"
        android:textSize="16sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/tvBody"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="14dp"
        android:lineSpacingExtra="6dp"
        android:text="Ready for binocular waveguide rendering."
        android:textColor="#FFFFFF"
        android:textSize="22sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/tvStatus"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="18dp"
        android:text="SLIDE 1/3 · TAP TO CONFIRM"
        android:textColor="#4ADE80"
        android:textSize="14sp" />
</LinearLayout>
```
