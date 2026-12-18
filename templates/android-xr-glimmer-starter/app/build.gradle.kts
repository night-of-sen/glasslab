plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.glasslab.xr.starter"
    compileSdk = 37

    defaultConfig {
        applicationId = "com.glasslab.xr.starter"
        minSdk = 34
        targetSdk = 37
        versionCode = 1
        versionName = "1.0.0"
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
