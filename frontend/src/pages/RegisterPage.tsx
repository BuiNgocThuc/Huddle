import { Register } from 'components';

export default function RegisterPage() {
    return (
        <div className="flex h-dvh flex-col items-center justify-center bg-muted p-6 md:p-10 absolute inset-0 z-0 bg-gradient-mist">
            <div className="w-full max-w-sm md:max-w-4xl">
                <Register />
            </div>
        </div>
    )
}
