import { Alert as RNAlert, Platform } from 'react-native';

export interface AlertButton {
  text?: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

export interface AlertOptions {
  cancelable?: boolean;
  onDismiss?: () => void;
}

/**
  * Custom cross-platform Alert utility.
  * Falls back to window.alert and window.confirm on the web,
  * while using the native Alert API on iOS and Android.
  */
export const Alert = {
  alert: (
    title: string,
    message?: string,
    buttons?: AlertButton[],
    options?: AlertOptions
  ): void => {
    if (Platform.OS === 'web') {
      const displayMessage = message ? `${title}\n\n${message}` : title;

      if (!buttons || buttons.length === 0) {
        window.alert(displayMessage);
        options?.onDismiss?.();
        return;
      }

      if (buttons.length === 1) {
        window.alert(displayMessage);
        buttons[0].onPress?.();
        return;
      }

      if (buttons.length > 2) {
        const optionsList = buttons.map((b, i) => `${i + 1}: ${b.text || 'Option'}`).join('\n');
        const choice = window.prompt(`${displayMessage}\n\nSelect an option:\n${optionsList}`);
        if (choice !== null) {
          const idx = parseInt(choice, 10) - 1;
          if (idx >= 0 && idx < buttons.length) {
            buttons[idx].onPress?.();
            return;
          }
        }
        options?.onDismiss?.();
        return;
      }

      // Map cancel and confirm styles for web confirm dialogs
      const cancelButton = buttons.find(b => b.style === 'cancel');
      const confirmButton = buttons.find(b => b.style !== 'cancel') || buttons[0];

      const confirmed = window.confirm(displayMessage);
      if (confirmed) {
        confirmButton.onPress?.();
      } else {
        if (cancelButton) {
          cancelButton.onPress?.();
        }
      }
    } else {
      RNAlert.alert(title, message, buttons, options);
    }
  }
};
