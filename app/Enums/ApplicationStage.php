<?php

namespace App\Enums;

enum ApplicationStage: string
{
    case Applied = 'applied';
    case Screening = 'screening';
    case Interview = 'interview';
    case Offering = 'offering';
    case Hired = 'hired';
    case Rejected = 'rejected';
}
