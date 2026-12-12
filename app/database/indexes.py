

async def create_otp_indexes(db):
    await db.otp_verifications.create_index(
        "user_id",
        unique=True
    )

    await db.otp_verifications.create_index(
        "expires_at",
        expireAfterSeconds=0
    )

async def create_conversation_indexes(db):

    await db.conversation.create_index(
        "expires_at",
        expireAfterSeconds=0,
        name="temporary_conversation_ttl"
    )


async def create_message_indexes(db):

    await db.message.create_index(
        "expires_at",
        expireAfterSeconds=0,
        name="temporary_message_ttl"
    )