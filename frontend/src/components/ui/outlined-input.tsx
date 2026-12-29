import type {ComponentProps} from 'react';
import {cn} from 'cn';

import {Field, FieldLabel} from '@/components/ui/field';
import {Input} from '@/components/ui/input';

type OutlinedInputProps = Omit<ComponentProps<typeof Input>, 'id'> & {
    id: string;
    label: string;
};

function OutlinedInput({id, label, placeholder = ' ', className, ...props}: OutlinedInputProps) {
    return (
        <Field className="outlined-input-frame">
            <Input
                {...props}
                id={id}
                placeholder={placeholder || ' '}
                className={cn('outlined-input-control', className)}
            />
            <FieldLabel
                htmlFor={id}
                className="outlined-input-label"
            >
                {label}
            </FieldLabel>
            <fieldset aria-hidden="true" className="outlined-input-outline">
                <legend>
                    <span>{label}</span>
                </legend>
            </fieldset>
        </Field>
    );
}

export {OutlinedInput};
