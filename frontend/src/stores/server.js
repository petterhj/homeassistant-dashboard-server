import { reactive, toRefs, computed } from 'vue';
import router from '@/router';
import { ValidationError } from '@/util/errors';

const state = reactive({
  config: null,
});

export function useServer() {
  const getConfig = async () => {
    if (state.config) {
      return state.config;
    }

    console.info('Fetching dashboard config...');

    const response = await fetch('/api/config');

    console.info(
      `Request: ${response.url}, status=${response.status}, ok=${response.ok}`
    );

    if (!response?.ok) {
      if (response.status === 422) {
        const data = await response.json();
        throw new ValidationError('Configuration error', data?.detail);
      }
      throw new Error(`Server connection error (${response.status})`);
    }

    try {
      const data = await response.json();
      state.config = data;
    } catch {
      throw new Error(`Received invalid JSON response from ${response.url}`);
    }

    return state.config;
  };

  // Reload the page when the server configuration changes
  const watchConfig = (intervalMs = 10000) => {
    let lastHash;

    const check = async () => {
      let hash;
      try {
        const response = await fetch('/api/config/hash');
        if (response.ok) {
          ({ hash } = await response.json());
        } else if (response.status === 422) {
          hash = 'invalid';
        } else {
          return; // Server unavailable, e.g. while restarting
        }
      } catch {
        return;
      }

      if (lastHash !== undefined && hash !== lastHash) {
        console.info('Configuration changed, reloading...');
        window.location.reload();
      }
      lastHash = hash;
    };

    check();
    return setInterval(check, intervalMs);
  };

  const currentView = computed(() => {
    const { viewName } = router.currentRoute.value.params;
    if (!state.config || !viewName) {
      return null;
    }
    
    return state.config.views?.find(view => view.name === viewName) || null;
  });

  return { ...toRefs(state), getConfig, watchConfig, currentView };
}
