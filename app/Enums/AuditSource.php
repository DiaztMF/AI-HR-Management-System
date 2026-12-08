<?php

namespace App\Enums;

enum AuditSource: string
{
    case Web = 'web';
    case Telegram = 'telegram';
}
