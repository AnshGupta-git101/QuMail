from pydantic import BaseModel


class ConnectRequest(BaseModel):
    email: str
    app_password: str


class ConnectResponse(BaseModel):
    success: bool
    account: str
    session_token: str


class LogoutRequest(BaseModel):
    session_token: str
