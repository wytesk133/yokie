import { createEffect, type ParentProps } from "solid-js";
import styles from "./modal.module.css";

interface ModalProps extends ParentProps {
  open: boolean;
  onClose?: () => void;
}

export function Modal(props: ModalProps) {
  let dialogRef!: HTMLDialogElement;

  createEffect(
    () => props.open,
    (isOpen) => {
      if (!dialogRef) return;
      if (isOpen && !dialogRef.open) {
        dialogRef.showModal();
      } else if (!isOpen && dialogRef.open) {
        dialogRef.close();
      }
    },
  );

  return (
    <dialog
      ref={dialogRef}
      class={styles.modal}
      closedby="closerequest"
      onClose={() => props.onClose?.()}
    >
      {props.children}
    </dialog>
  );
}
