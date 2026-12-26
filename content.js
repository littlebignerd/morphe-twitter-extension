// Content script for X (Twitter) Bookmarks Exporter

(() => {
  if (window.__xBookmarksExporterLoaded) return;
  window.__xBookmarksExporterLoaded = true;

  let collectedTweets = new Map(); // key: tweetUrl, value: tweetObj
  let isScrolling = false;
  let scrollTimer = null;

  function extractTweetData(article) {
    try {
      // Find status link (e.g. /user/status/123456)
      const timeEl = article.querySelector("time");
      const statusLinkEl = timeEl ? timeEl.closest("a") : article.querySelector('a[href*="/status/"]');
      const href = statusLinkEl ? statusLinkEl.getAttribute("href") : null;
      const tweetUrl = href ? `https://x.com${href.split("?")[0]}` : null;

      if (!tweetUrl) return null;

      // Author info
      const userNameContainer = article.querySelector('[data-testid="User-Name"]');
      let authorName = "";
      let authorHandle = "";
      if (userNameContainer) {
        const spans = Array.from(userNameContainer.querySelectorAll("span"));
        const handleSpan = spans.find((s) => s.textContent.trim().startsWith("@"));
        authorHandle = handleSpan ? handleSpan.textContent.trim() : "";
        const nameSpan = spans.find(
          (s) => s.textContent.trim() && !s.textContent.trim().startsWith("@") && s.textContent.trim() !== "·"
        );
        authorName = nameSpan ? nameSpan.textContent.trim() : "";
      }

      // Timestamp
      const timestamp = timeEl ? timeEl.getAttribute("datetime") || timeEl.textContent.trim() : "";

      // Tweet text
      const textEl = article.querySelector('[data-testid="tweetText"]');
      const text = textEl ? textEl.innerText.trim() : "";

      // External links inside tweet
      const links = [];
      if (textEl) {
        textEl.querySelectorAll("a[href]").forEach((a) => {
          const linkHref = a.getAttribute("href");
          if (linkHref && (linkHref.startsWith("http://") || linkHref.startsWith("https://"))) {
            links.push(linkHref);
          }
        });
      }

      return {
        url: tweetUrl,
        authorName,
        authorHandle,
        timestamp,
        text,
        links
      };
    } catch (e) {
      return null;
    }
  }

  function collectVisibleTweets() {
    const articles = document.querySelectorAll('article[data-testid="tweet"]');
    let added = 0;
    articles.forEach((article) => {
      const data = extractTweetData(article);
      if (data && !collectedTweets.has(data.url)) {
        collectedTweets.set(data.url, data);
        added++;
      }
    });
    return added;
  }

  function startAutoScroll() {
    if (isScrolling) return;
    isScrolling = true;
    collectVisibleTweets();

    let unchangedRounds = 0;
    let lastHeight = document.documentElement.scrollHeight;

    scrollTimer = setInterval(() => {
      if (!isScrolling) {
        clearInterval(scrollTimer);
        return;
      }

      window.scrollBy(0, window.innerHeight * 0.85);
      collectVisibleTweets();

      const newHeight = document.documentElement.scrollHeight;
      if (newHeight === lastHeight && window.innerHeight + window.scrollY >= newHeight - 100) {
        unchangedRounds++;
      } else {
        unchangedRounds = 0;
        lastHeight = newHeight;
      }

      // Notify popup if open
      chrome.runtime.sendMessage({
        type: "COLLECTION_UPDATE",
        count: collectedTweets.size,
        isScrolling
      }).catch(() => {});

      // Stop automatically if we hit the bottom for 4 consecutive checks (~4s)
      if (unchangedRounds >= 4) {
        stopAutoScroll();
      }
    }, 1000);
  }

  function stopAutoScroll() {
    isScrolling = false;
    if (scrollTimer) {
      clearInterval(scrollTimer);
      scrollTimer = null;
    }
    collectVisibleTweets();
    chrome.runtime.sendMessage({
      type: "COLLECTION_UPDATE",
      count: collectedTweets.size,
      isScrolling: false
    }).catch(() => {});
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === "GET_STATUS") {
      sendResponse({
        isBookmarksPage: window.location.pathname.includes("/i/bookmarks"),
        count: collectedTweets.size,
        isScrolling
      });
    } else if (msg.type === "COLLECT_VISIBLE") {
      collectVisibleTweets();
      sendResponse({
        count: collectedTweets.size,
        tweets: Array.from(collectedTweets.values())
      });
    } else if (msg.type === "START_SCROLL") {
      startAutoScroll();
      sendResponse({ ok: true, count: collectedTweets.size, isScrolling: true });
    } else if (msg.type === "STOP_SCROLL") {
      stopAutoScroll();
      sendResponse({ ok: true, count: collectedTweets.size, isScrolling: false });
    } else if (msg.type === "GET_TWEETS") {
      sendResponse({
        tweets: Array.from(collectedTweets.values())
      });
    } else if (msg.type === "CLEAR_TWEETS") {
      collectedTweets.clear();
      sendResponse({ ok: true, count: 0 });
    }
    return true;
  });
})();
