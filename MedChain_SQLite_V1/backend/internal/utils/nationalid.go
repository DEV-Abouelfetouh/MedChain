package utils

import (
	"errors"
	"strconv"
	"time"
)

var ErrInvalidNationalID = errors.New("invalid Egyptian national id")

func ParseNationalID(nid string) (birthDate string, age int, gender string, err error) {
	if len(nid) != 14 {
		return "", 0, "", ErrInvalidNationalID
	}
	for _, c := range nid {
		if c < '0' || c > '9' {
			return "", 0, "", ErrInvalidNationalID
		}
	}

	centuryDigit := int(nid[0] - '0')
	if centuryDigit != 2 && centuryDigit != 3 {
		return "", 0, "", ErrInvalidNationalID
	}

	year, _ := strconv.Atoi(nid[1:3])
	month, _ := strconv.Atoi(nid[3:5])
	day, _ := strconv.Atoi(nid[5:7])

	if month < 1 || month > 12 || day < 1 || day > 31 {
		return "", 0, "", ErrInvalidNationalID
	}

	baseYear := 1900
	if centuryDigit == 3 {
		baseYear = 2000
	}

	birth := time.Date(baseYear+year, time.Month(month), day, 0, 0, 0, 0, time.UTC)
	if birth.Year() != baseYear+year || int(birth.Month()) != month || birth.Day() != day {
		return "", 0, "", ErrInvalidNationalID
	}

	if birth.After(time.Now().UTC()) {
		return "", 0, "", ErrInvalidNationalID
	}

	now := time.Now().UTC()
	age = now.Year() - birth.Year()
	if now.Month() < birth.Month() || (now.Month() == birth.Month() && now.Day() < birth.Day()) {
		age--
	}

	serialLastDigit := int(nid[12] - '0')
	if serialLastDigit%2 == 1 {
		gender = "Male"
	} else {
		gender = "Female"
	}

	birthDate = birth.Format("2006-01-02")
	return birthDate, age, gender, nil
}
