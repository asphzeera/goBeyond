const { withAndroidManifest } = require('expo/config-plugins');

/**
 * Expo Config Plugin para registrar a MainActivity do goBeyond como um Launcher (Home App) no Android.
 */
module.exports = function withAndroidLauncher(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults;
    const application = manifest.manifest.application?.[0];
    if (!application?.activity) return config;

    const mainActivity = application.activity.find(
      (act) =>
        act.$?.['android:name'] === '.MainActivity' ||
        act['intent-filter']?.some((filter) =>
          filter.action?.some((a) => a.$?.['android:name'] === 'android.intent.action.MAIN')
        )
    );

    if (mainActivity) {
      const mainFilter = mainActivity['intent-filter']?.find((filter) =>
        filter.action?.some((a) => a.$?.['android:name'] === 'android.intent.action.MAIN')
      );

      if (mainFilter) {
        mainFilter.category = mainFilter.category || [];
        const existing = new Set(mainFilter.category.map((c) => c.$?.['android:name']));
        for (const cat of [
          'android.intent.category.HOME',
          'android.intent.category.DEFAULT',
        ]) {
          if (!existing.has(cat)) {
            mainFilter.category.push({ $: { 'android:name': cat } });
          }
        }
      }
    }

    return config;
  });
};
