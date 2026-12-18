# Android XR — Verified Jetpack Compose Glimmer & SceneCore Patterns (Dec 2026)

## 1. Gradle Dependencies (`app/build.gradle.kts`) — Display Glasses (Glimmer)

```kotlin
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android") // Requires Kotlin 2.2+
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.glasslab.xr.glimmer"
    compileSdk = 37

    defaultConfig {
        applicationId = "com.glasslab.xr.glimmer"
        minSdk = 34
        targetSdk = 37
        versionCode = 1
        versionName = "1.0"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation("androidx.activity:activity-compose:1.10.0")
    implementation("androidx.xr.glimmer:glimmer:1.0.0-alpha23")
    implementation("androidx.xr.glimmer:glimmer-google-fonts:1.0.0-alpha23")
    implementation("androidx.xr.projected:projected:1.0.0-alpha13")
}
```

## 2. Manifest Declaration for Projected Glasses (`AndroidManifest.xml`)

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application
        android:label="GlassLab Glimmer"
        android:theme="@android:style/Theme.DeviceDefault.NoActionBar">

        <!-- Activity projected onto connected Android XR Display Glasses -->
        <activity
            android:name=".GlassesHudActivity"
            android:exported="true"
            android:requiredDisplayCategory="android.hardware.display.category.XR_PROJECTED">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

## 3. Glimmer Theme, `ActionCard`, and Indirect Pointer Gestures

```kotlin
package com.glasslab.xr.glimmer

import androidx.compose.foundation.background
import androidx.compose.foundation.focusable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.xr.glimmer.ActionCard
import androidx.xr.glimmer.GlimmerTheme
import androidx.xr.glimmer.Text
import androidx.xr.glimmer.onIndirectPointerGesture

@Composable
fun GlanceablePromptScreen(
    items: List<String>,
    onConfirm: (Int) -> Unit
) {
    var index by remember { mutableIntStateOf(0) }
    val focusRequester = remember { FocusRequester() }

    LaunchedEffect(Unit) {
        focusRequester.requestFocus()
    }

    GlimmerTheme {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color.Black) // Pure black = optically transparent
                .padding(24.dp)
                .focusRequester(focusRequester)
                .focusable()
                .onIndirectPointerGesture(
                    onClick = { onConfirm(index) },
                    onSwipeForward = { index = (index + 1) % items.size },
                    onSwipeBackward = { index = (index - 1 + items.size) % items.size }
                ),
            contentAlignment = Alignment.Center
        ) {
            ActionCard(
                title = { Text("Card ${index + 1} / ${items.size}") },
                action = { Text("Tap temple to confirm") },
                onClick = { onConfirm(index) }
            ) {
                Text(items[index])
            }
        }
    }
}
```

## 4. Glimmer `AlertDialog` (Never Use Material3 Dialog)

```kotlin
import androidx.xr.glimmer.AlertDialog
import androidx.xr.glimmer.Button
import androidx.xr.glimmer.Text

@Composable
fun GlassesConfirmDialog(onConfirm: () -> Unit, onDismiss: () -> Unit) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("End Session?") },
        text = { Text("Your notes are already synced to your phone.") },
        confirmButton = {
            Button(onClick = onConfirm) { Text("End") }
        },
        dismissButton = {
            Button(onClick = onDismiss) { Text("Keep Open") }
        }
    )
}
```

## 5. Immersive XR Headsets Only (SceneCore + Compose for XR)

Only add these when targeting **XR Headsets / Wired XR Glasses** (NOT optical display glasses):
```kotlin
dependencies {
    implementation("androidx.xr.scenecore:scenecore:1.0.0-beta02")
    implementation("androidx.xr.arcore:arcore:1.0.0-beta02")
    implementation("androidx.xr.compose:compose:1.0.0-alpha05")
}
```
- Use `Subspace { SpatialPanel(...) { ... } }` to lift Compose UI into 3D space.
- Keep 3D glTF models within `<= 200,000` scene tris / `<= 120` draw calls / `<= 2048px` textures (verify via `glasslab check-asset <file.glb> --device samsung-android-xr`).
