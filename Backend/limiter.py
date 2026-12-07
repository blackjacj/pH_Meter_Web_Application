from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity

limiter = Limiter(
    key_func=get_remote_address,   # limits are counted per IP address
    default_limits=[],             # only the routes you decorate are limited
    storage_uri="memory://",
)

def user_or_ip():
    try:
        verify_jwt_in_request(optional=True)
        identity = get_jwt_identity()
        if identity:
            return f"user:{identity}"
    except Exception:
        pass
    return get_remote_address()