using UnityEngine;

[CreateAssetMenu(fileName="PuppyConfig", menuName="Game/PuppyConfig")]
public class PuppyConfig : ScriptableObject {
    [Header("Presentation")]
    public string puppyName = "Byte";
    public Color primaryColor = new Color(1f, 0.82f, 0.4f); // warm yellow default
    public Color accentColor = new Color(0.03f, 0.23f, 0.30f); // deep teal

    [Header("Behavior")]
    [Range(0.05f, 0.5f)] public float followLag = 0.14f; // lower = snappier follow
    [Range(0f, 6f)] public float magnetRadius = 2.25f;   // coin magnet during power-up

    [Header("Audio")]
    public AudioClip barkSfx;
}
