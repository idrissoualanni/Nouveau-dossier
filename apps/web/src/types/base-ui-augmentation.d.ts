import * as React from 'react';

declare module '@base-ui/react/button' {
  interface ButtonProps {
    className?: string;
    children?: React.ReactNode;
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
  }
}

declare module '@base-ui/react/dialog' {
  interface DialogRootProps {
    children?: React.ReactNode;
  }
  interface DialogTriggerProps {
    className?: string;
    children?: React.ReactNode;
  }
  interface DialogPortalProps {
    children?: React.ReactNode;
  }
  interface DialogBackdropProps {
    className?: string;
    children?: React.ReactNode;
  }
  interface DialogPopupProps {
    className?: string;
    children?: React.ReactNode;
  }
  interface DialogCloseProps {
    className?: string;
    children?: React.ReactNode;
    render?: React.ReactNode;
  }
  interface DialogTitleProps {
    className?: string;
    children?: React.ReactNode;
  }
  interface DialogDescriptionProps {
    className?: string;
    children?: React.ReactNode;
  }
}

declare module '@base-ui/react/menu' {
  interface MenuRootProps {
    children?: React.ReactNode;
  }
  interface MenuPortalProps {
    children?: React.ReactNode;
  }
  interface MenuTriggerProps {
    className?: string;
    children?: React.ReactNode;
  }
  interface MenuPositionerProps {
    className?: string;
    children?: React.ReactNode;
  }
  interface MenuPopupProps {
    className?: string;
    children?: React.ReactNode;
  }
  interface MenuGroupProps {
    className?: string;
    children?: React.ReactNode;
  }
  interface MenuGroupLabelProps {
    className?: string;
    children?: React.ReactNode;
  }
  interface MenuItemProps {
    className?: string;
    children?: React.ReactNode;
  }
  interface MenuCheckboxItemProps {
    className?: string;
    children?: React.ReactNode;
    checked?: boolean;
  }
  interface MenuCheckboxItemIndicatorProps {
    className?: string;
    children?: React.ReactNode;
  }
  interface MenuRadioGroupProps {
    className?: string;
    children?: React.ReactNode;
  }
  interface MenuRadioItemProps {
    className?: string;
    children?: React.ReactNode;
  }
  interface MenuRadioItemIndicatorProps {
    className?: string;
    children?: React.ReactNode;
  }
  interface MenuSeparatorProps {
    className?: string;
  }
  interface MenuSubmenuRootProps {
    children?: React.ReactNode;
  }
  interface MenuSubmenuTriggerProps {
    className?: string;
    children?: React.ReactNode;
  }
}

declare module '@base-ui/react/input' {
  interface InputProps {
    className?: string;
    type?: string;
  }
}

declare module '@base-ui/react/avatar' {
  interface AvatarRootProps {
    className?: string;
    children?: React.ReactNode;
  }
  interface AvatarImageProps {
    className?: string;
    src?: string;
    alt?: string;
  }
  interface AvatarFallbackProps {
    className?: string;
    children?: React.ReactNode;
  }
}
