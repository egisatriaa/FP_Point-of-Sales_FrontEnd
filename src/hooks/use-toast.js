import { useState, useEffect } from 'react';

const listeners = [];
let memoryState = { toasts: [] };

function dispatch(action) {
    memoryState = reducer(memoryState, action);
    listeners.forEach((listener) => {
        listener(memoryState);
    });
}

const reducer = (state, action) => {
    switch (action.type) {
        case 'ADD_TOAST':
            return {
                ...state,
                toasts: [action.toast, ...state.toasts].slice(0, 5),
            };
        case 'DISMISS_TOAST':
            return {
                ...state,
                toasts: state.toasts.filter((t) => t.id !== action.toastId),
            };
        case 'REMOVE_TOAST':
            return {
                ...state,
                toasts: state.toasts.filter((t) => t.id !== action.toastId),
            };
        default:
            return state;
    }
};

let count = 0;
function genId() {
    count = (count + 1) % Number.MAX_SAFE_INTEGER;
    return count.toString();
}

function toast({ title, description, variant = 'default', duration = 3000 }) {
    const id = genId();

    const dismiss = () => dispatch({ type: 'DISMISS_TOAST', toastId: id });

    dispatch({
        type: 'ADD_TOAST',
        toast: {
            id,
            title,
            description,
            variant,
            open: true,
            onOpenChange: (open) => {
                if (!open) dismiss();
            },
        },
    });

    if (duration !== Infinity) {
        setTimeout(() => {
            dismiss();
        }, duration);
    }

    return {
        id,
        dismiss,
    };
}

function useToast() {
    const [state, setState] = useState(memoryState);

    useEffect(() => {
        listeners.push(setState);
        return () => {
            const index = listeners.indexOf(setState);
            if (index > -1) {
                listeners.splice(index, 1);
            }
        };
    }, [state]);

    return {
        ...state,
        toast,
        dismiss: (toastId) => dispatch({ type: 'DISMISS_TOAST', toastId }),
    };
}

export { useToast, toast };
