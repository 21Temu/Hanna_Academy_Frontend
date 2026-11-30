export type ModalOptions = {
  title?: string;
  confirmLabel?: string;
  cancelLabel?: string;
};

export type ModalRequest = {
  id: number;
  kind: 'message' | 'confirmation';
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  resolve: (confirmed: boolean) => void;
};

type ModalEnqueue = (request: ModalRequest) => void;

let enqueueModal: ModalEnqueue | null = null;
let nextModalId = 0;

export function registerModalHost(enqueue: ModalEnqueue) {
  enqueueModal = enqueue;
  return () => {
    if (enqueueModal === enqueue) enqueueModal = null;
  };
}

function requestModal(
  kind: ModalRequest['kind'],
  message: string,
  options: ModalOptions = {}
) {
  return new Promise<boolean>((resolve, reject) => {
    if (!enqueueModal) {
      reject(new Error('ModalProvider is not mounted.'));
      return;
    }

    enqueueModal({
      id: ++nextModalId,
      kind,
      title: options.title || (kind === 'message' ? 'Notice' : 'Please confirm'),
      message,
      confirmLabel: options.confirmLabel || (kind === 'message' ? 'OK' : 'Confirm'),
      cancelLabel: options.cancelLabel || 'Cancel',
      resolve,
    });
  });
}

export function showMessage(message: string, options: ModalOptions = {}) {
  return requestModal('message', message, options).then(() => undefined);
}

export function showConfirmation(message: string, options: ModalOptions = {}) {
  return requestModal('confirmation', message, options);
}
