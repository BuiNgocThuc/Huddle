import { ArrowRight } from 'lucide-react';
import { Link, Outlet, useMatch } from 'react-router';

import { Button, Card, FieldDescription } from '../ui';

export default function AuthLayout() {
    const isLogin = Boolean(useMatch('/login'));
    const view = isLogin ? 'login' : 'register';
    const switchTo = isLogin ? '/register' : '/login';

    return (
        <main className="bg-gradient-mist flex min-h-svh items-center justify-center p-4 md:p-10">
            <div className="flex w-full max-w-sm flex-col gap-4 md:max-w-4xl">
                <Card
                    className="auth-layout-card outline-rouneded-border relative w-full overflow-hidden bg-card p-0 ring-0"
                    data-auth-view={view}
                >
                    <div className="auth-layout-form">
                        <div key={view} className="auth-layout-content">
                            <Outlet />
                        </div>
                    </div>
                    <aside className="auth-layout-panel">
                        <div key={view} className="auth-layout-content flex max-w-xs flex-col items-center gap-4 text-center">
                            <h2 className="text-3xl font-bold tracking-tight text-balance text-foreground">
                                {isLogin ? 'Bạn mới đến Huddle?' : 'Bạn đã có tài khoản?'}
                            </h2>
                            <p className="text-sm leading-relaxed text-pretty text-foreground/80">
                                {isLogin
                                    ? 'Tạo tài khoản để bắt đầu trò chuyện cùng bạn bè.'
                                    : 'Đăng nhập để tiếp tục những cuộc trò chuyện của bạn.'}
                            </p>
                            <Button
                                render={<Link to={switchTo} />}
                                nativeButton={false}
                                className="button-surface mt-2 h-11 gap-2 px-5 text-sm font-semibold"
                            >
                                {isLogin ? 'Tạo tài khoản' : 'Đăng nhập'}
                                <ArrowRight aria-hidden="true" />
                            </Button>
                        </div>
                    </aside>
                </Card>
                <FieldDescription
                    aria-hidden={isLogin || undefined}
                    className={isLogin ? 'invisible text-center' : 'text-center'}
                >
                    Bằng cách tiếp tục, bạn đồng ý với <a href="#">Điều khoản dịch vụ</a> và{' '}
                    <a href="#">Chính sách bảo mật</a> của chúng tôi.
                </FieldDescription>
            </div>
        </main>
    );
}
