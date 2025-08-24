using UnityEngine;

/// <summary>
/// Attracts objects tagged "Collectible" when enabled.
/// Enable/disable this during a power-up window.
/// </summary>
public class CoinMagnet : MonoBehaviour {
    public PuppyConfig config;
    public float pullStrength = 8f;

    void Update() {
        float radius = config != null ? config.magnetRadius : 2.25f;
        Collider2D[] hits = Physics2D.OverlapCircleAll(transform.position, radius);
        foreach (var h in hits) {
            if (h != null && h.CompareTag("Collectible")) {
                Vector3 dir = (transform.position - h.transform.position);
                h.transform.position += dir.normalized * pullStrength * Time.deltaTime;
            }
        }
    }

    void OnDrawGizmosSelected() {
        float radius = config != null ? config.magnetRadius : 2.25f;
        Gizmos.color = Color.yellow;
        Gizmos.DrawWireSphere(transform.position, radius);
    }
}
