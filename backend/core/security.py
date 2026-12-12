from fastapi import Request

async def security_and_rate_limit_middleware(request: Request, call_next):
    return await call_next(request)
