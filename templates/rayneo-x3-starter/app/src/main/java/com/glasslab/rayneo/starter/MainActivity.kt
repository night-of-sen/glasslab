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
        "1/3 · RayNeo X3 Starter\nSlide temple forward/back to switch cards.",
        "2/3 · Waveguide Physics\n#000000 stays transparent. Keep lit APL <= 40%.",
        "3/3 · Ready for AI Features\nTap temple to confirm, double-tap to exit."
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
                            mBindingPair.updateView {
                                tvStatus.text = "CONFIRMED · CARD ${currentIndex + 1}"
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
            tvTitle.text = "GLASSLAB · RAYNEO X3"
            tvBody.text = slides[currentIndex]
            tvStatus.text = "CARD ${currentIndex + 1}/${slides.size} · TAP TO CONFIRM"
        }
    }
}
