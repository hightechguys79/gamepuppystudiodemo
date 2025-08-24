using UnityEngine;

[RequireComponent(typeof(Animator))]
public class PuppyFollow : MonoBehaviour {
    [Tooltip("Main player transform (Toilet-bot).")]
    public Transform player;
    public PuppyConfig config;

    [Header("Offsets (2D)")]
    public float followDistance = 1.35f; // behind player (X)
    public float sideOffset = 0.6f;      // slight side offset so both are visible
    public float verticalOffset = 0.1f;  // tiny lift so puppy doesn't overlap feet

    [Header("Movement")]
    public float maxSpeed = 10f;

    private Animator anim;
    private Vector3 velocity;

    void Awake() {
        anim = GetComponent<Animator>();
    }

    void LateUpdate() {
        if (player == null) return;

        // Desired trailing position (assumes Right is +X, Up is +Y in 2D)
        Vector3 right = Vector3.right;
        Vector3 up = Vector3.up;

        Vector3 targetPos = player.position
                          - right * followDistance
                          + right * sideOffset
                          + up * verticalOffset;

        float smooth = Mathf.Max(0.01f, config != null ? config.followLag : 0.14f);
        transform.position = Vector3.SmoothDamp(transform.position, targetPos, ref velocity, smooth, maxSpeed);

        // Simple left/right flip based on player relative position
        float dx = player.position.x - transform.position.x;
        Vector3 scale = transform.localScale;
        scale.x = Mathf.Abs(scale.x) * (dx >= 0 ? 1f : -1f);
        transform.localScale = scale;

        if (anim != null) {
            anim.SetFloat("speed", velocity.magnitude);
        }
    }

    /// <summary>
    /// Bark helper: trigger animation & optional audio.
    /// Hook this to a button or power-up event.
    /// </summary>
    public void Bark() {
        if (anim != null) anim.SetTrigger("bark");
        if (config != null && config.barkSfx != null) {
            AudioSource.PlayClipAtPoint(config.barkSfx, transform.position);
        }
    }
}
