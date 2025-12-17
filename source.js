/**
 * Croma Smart Filter
 * A bookmarklet to improve the browsing experience on Croma.com
 * Features: Hides Out-of-Stock items, Auto-loads more items, Smart-Pause for sorting.
 */

(function() {
    // Configuration Constants
    const INTERVAL_NAME = "cromaAutoFilterInterval";
    const BADGE_ID = "croma-perm-badge";
    const REFRESH_RATE = 1500; // Check DOM every 1.5 seconds
    const PAUSE_THRESHOLD = 1000; // Pause auto-clicks if mouse moved within 1s

    // Prevent duplicate execution
    if (document.getElementById(BADGE_ID)) {
        return alert("Control panel is already active!");
    }

    // State Tracking
    let lastInteraction = Date.now();

    // Event Listener: Track mouse movement to detect user interaction (e.g. Sorting)
    document.addEventListener("mousemove", () => {
        lastInteraction = Date.now();
    });

    // --- UI Construction ---
    const badge = document.createElement("div");
    badge.id = BADGE_ID;
    badge.style.cssText = "position:fixed;bottom:80px;right:10px;background:#00bfa5;color:#fff;padding:8px 12px;border-radius:30px;font-family:sans-serif;font-weight:bold;z-index:99999;box-shadow:0 4px 10px rgba(0,0,0,0.3);font-size:12px;display:flex;align-items:center;gap:10px;transition:all 0.3s;";

    // Status Text (Clickable to Toggle)
    const textSpan = document.createElement("span");
    textSpan.innerText = "Filter: ON";
    textSpan.style.cursor = "pointer";
    badge.appendChild(textSpan);

    // Close Button (Clickable to Exit)
    const closeBtn = document.createElement("span");
    closeBtn.innerHTML = "&times;";
    closeBtn.style.cssText = "background:rgba(0,0,0,0.2);border-radius:50%;width:20px;height:20px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:16px;line-height:1;";
    badge.appendChild(closeBtn);

    document.body.appendChild(badge);

    // --- Core Logic ---

    // 1. Exit Function: Completely removes the script
    const stopScript = () => {
        console.log("Croma Smart Filter: Removed.");
        clearInterval(window[INTERVAL_NAME]);
        window[INTERVAL_NAME] = null;
        badge.remove();
        // Clean up event listeners (optional, though anon functions are hard to remove)
    };

    // 2. Filter Function: Removes unavailable items from DOM
    const filterDOM = () => {
        const productList = document.querySelector("#product-list-back");
        if (productList) {
            Array.from(productList.children).forEach(card => {
                if (card.querySelector(".not-available-text")) {
                    card.remove();
                }
            });
        }
    };

    // 3. Auto-Clicker: Handles "Load More" logic
    const autoLoad = () => {
        // Smart Pause: Don't click if user moved mouse recently (prevent closing Dropdowns)
        if (Date.now() - lastInteraction < PAUSE_THRESHOLD) return;

        const loadBtn = document.querySelector("div.view-more-div > button");
        if (loadBtn && loadBtn.style.display !== "none") {
            loadBtn.click();
            loadBtn.innerText = "Auto-loading...";
        }
    };

    // 4. Toggle State Functions
    const toggleOff = () => {
        clearInterval(window[INTERVAL_NAME]);
        window[INTERVAL_NAME] = null;
        badge.style.backgroundColor = "#ef5350"; // Red
        textSpan.innerText = "Filter: OFF (Tap to Start)";
    };

    const toggleOn = () => {
        badge.style.backgroundColor = "#00bfa5"; // Green
        textSpan.innerText = "Filter: ON";
        
        // Start the Loop
        window[INTERVAL_NAME] = setInterval(() => {
            filterDOM();
            autoLoad();
        }, REFRESH_RATE);
    };

    // --- Event Bindings ---
    textSpan.onclick = () => {
        window[INTERVAL_NAME] ? toggleOff() : toggleOn();
    };
    closeBtn.onclick = stopScript;

    // Start immediately
    toggleOn();
})();
