package app.template.patches.shared

import app.morphe.patcher.patch.Compatibility

internal object Constants {
    val COMPATIBILITY_TWITTER = Compatibility(
        name = "X (Twitter)",
        packageName = "com.twitter.android",
        targets = listOf("12.19.1-release.0")
    )
}
