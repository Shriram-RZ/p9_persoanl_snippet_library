import bcrypt

# bcrypt only considers the first 72 bytes of the input and raises on longer
# values, so truncate before hashing/verifying.
_MAX_BYTES = 72


def _to_truncated_bytes(password: str) -> bytes:
    return password.encode("utf-8")[:_MAX_BYTES]


def hash_password(password: str) -> str:
    return bcrypt.hashpw(_to_truncated_bytes(password), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(_to_truncated_bytes(plain), hashed.encode("utf-8"))
