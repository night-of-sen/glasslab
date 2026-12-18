using UnityEngine;

namespace GlassLab.XR
{
    /// <summary>
    /// Hardware-agnostic bootstrapper for optical AR glasses & MR headsets.
    /// Enforces transparent black clear color for see-through optics and comfort-zone HUD distance.
    /// </summary>
    public class CrossDeviceGlassesRig : MonoBehaviour
    {
        [Header("Optical & Performance Defaults")]
        [Tooltip("Enable for optical see-through glasses (XREAL, VITURE, RayNeo) or MR passthrough.")]
        public bool opticalSeeThrough = true;

        [Tooltip("Target frame rate (60 for lightweight AR glasses, 90 for Quest 3 / PICO 4 Ultra).")]
        public int targetFrameRate = 90;

        [Header("Comfort-Zone HUD Placement")]
        public Transform hudCanvasRoot;
        [Range(1.0f, 2.5f)]
        public float comfortDistanceMeters = 1.5f;

        private void Awake()
        {
            Application.targetFrameRate = targetFrameRate;

            var mainCam = Camera.main;
            if (mainCam != null && opticalSeeThrough)
            {
                mainCam.clearFlags = CameraClearFlags.SolidColor;
                mainCam.backgroundColor = new Color(0f, 0f, 0f, 0f);
            }
        }

        private void Start()
        {
            if (hudCanvasRoot != null && Camera.main != null)
            {
                Transform cam = Camera.main.transform;
                hudCanvasRoot.position = cam.position + cam.forward * comfortDistanceMeters;
                hudCanvasRoot.rotation = Quaternion.LookRotation(hudCanvasRoot.position - cam.position);
            }
        }
    }
}
