#if FIREBASE_ENABLED
using Firebase;
using Firebase.Auth;
using UnityEngine;

public class FirebaseInit : MonoBehaviour {
    async void Start() {
        var status = await FirebaseApp.CheckAndFixDependenciesAsync();
        if (status == DependencyStatus.Available) {
            var auth = FirebaseAuth.DefaultInstance;
            if (auth.CurrentUser == null) {
                await auth.SignInAnonymouslyAsync(); // kid-safe: no PII
            }
        } else {
            Debug.LogWarning("Firebase dependencies not available: " + status);
        }
    }
}
#endif
