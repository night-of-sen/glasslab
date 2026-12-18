package com.glasslab.xr.starter

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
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

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            GlimmerStarterApp()
        }
    }
}

@Composable
fun GlimmerStarterApp() {
    val notes = remember {
        listOf(
            "Pure #000000 background stays transparent on optical waveguides.",
            "Swipe temple forward/backward to switch cards via onIndirectPointerGesture.",
            "Replace this list with live notifications, captions, or AI responses."
        )
    }
    var current by remember { mutableIntStateOf(0) }
    var ackCount by remember { mutableIntStateOf(0) }
    val focusRequester = remember { FocusRequester() }

    LaunchedEffect(Unit) {
        focusRequester.requestFocus()
    }

    GlimmerTheme {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color.Black)
                .padding(24.dp)
                .focusRequester(focusRequester)
                .focusable()
                .onIndirectPointerGesture(
                    onClick = { ackCount += 1 },
                    onSwipeForward = { current = (current + 1) % notes.size },
                    onSwipeBackward = { current = (current - 1 + notes.size) % notes.size }
                ),
            contentAlignment = Alignment.Center
        ) {
            ActionCard(
                title = { Text("GlassLab · ${current + 1}/${notes.size}") },
                action = { Text("Tap to acknowledge ($ackCount)") },
                onClick = { ackCount += 1 }
            ) {
                Text(notes[current])
            }
        }
    }
}
