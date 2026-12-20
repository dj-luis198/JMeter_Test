/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 97.72554965883245, "KoPercent": 2.274450341167551};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7513020833333334, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.14655172413793102, 500, 1500, "see books"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/94d388e1-e0b6-43f7-825c-5afcec4d62fa"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/34894d50-f6e9-4d81-9e2c-5944de9a87e3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.7333333333333333, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/848e112c-3dc0-4887-b7db-abe7cbb99f96"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/27af767d-5f9f-422d-92f9-623a5ff24957"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=851e97db-829a-4396-9156-d2ca053a4a1e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/794d3733-5d36-46cb-a62a-669ae39318e4"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d1c9e12e-0636-4106-922f-9294081a6287"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/0610dccf-5c8f-4229-82d8-d1593a844b0e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9090909090909091, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9090909090909091, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6428571428571429, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6428571428571429, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.42857142857142855, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.8636363636363636, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/851e97db-829a-4396-9156-d2ca053a4a1e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/3d32e027-fa57-4ec3-8b67-a91405ad45aa"], "isController": false}, {"data": [0.8095238095238095, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.07142857142857142, 500, 1500, "login"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/b9b11e79-380c-45ef-b8f0-13bb2c8967db"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=848e112c-3dc0-4887-b7db-abe7cbb99f96"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/350025d9-f3c5-476c-9d0a-78090637e3a0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/3c66b011-8d5b-4270-aa71-41b8b9f287c4"], "isController": false}, {"data": [0.5714285714285714, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f812c3c3-dca6-452f-ae86-0e03980b607f"], "isController": false}, {"data": [0.9318181818181818, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.2, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/656fa287-9c49-4318-993d-fddb69fbca57"], "isController": false}, {"data": [0.4090909090909091, 500, 1500, "register"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=34894d50-f6e9-4d81-9e2c-5944de9a87e3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f812c3c3-dca6-452f-ae86-0e03980b607f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=656fa287-9c49-4318-993d-fddb69fbca57"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.45689655172413796, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.4090909090909091, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=0610dccf-5c8f-4229-82d8-d1593a844b0e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.32142857142857145, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.2619047619047619, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/c24b57b3-e862-454e-a9ee-f00fcad1666d"], "isController": false}, {"data": [0.16379310344827586, 500, 1500, "addBook"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=94d388e1-e0b6-43f7-825c-5afcec4d62fa"], "isController": false}, {"data": [0.9741379310344828, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5603448275862069, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.8160919540229885, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.9772727272727273, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=794d3733-5d36-46cb-a62a-669ae39318e4"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/42cf0f5f-1663-4945-9b7f-8f59496d0b50"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/9a0d6b9c-cc17-438d-becf-469b1b3a102b"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c24b57b3-e862-454e-a9ee-f00fcad1666d"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b9b11e79-380c-45ef-b8f0-13bb2c8967db"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3c66b011-8d5b-4270-aa71-41b8b9f287c4"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1319, 30, 2.274450341167551, 407.38893100833985, 99, 7539, 121.0, 961.0, 1210.0, 2855.7999999999965, 5.279716920712182, 740.8988506033247, 3.8562851372366143], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 58, 0, 0.0, 1756.8103448275865, 1233, 4330, 1707.0, 2301.5, 2766.1999999999985, 4330.0, 0.2684054403006141, 322.98288828549084, 1.319747453040617], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/94d388e1-e0b6-43f7-825c-5afcec4d62fa", 3, 0, 0.0, 674.6666666666666, 413, 1142, 469.0, 1142.0, 1142.0, 1142.0, 0.03113195799261135, 0.025953432428085177, 0.01996417879083475], "isController": false}, {"data": ["deleteBook", 15, 3, 20.0, 1321.2666666666669, 112, 4205, 1013.0, 4148.6, 4205.0, 4205.0, 0.0787285858246557, 0.016022497349470945, 0.05275737850867064], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 3, 20.0, 1321.2666666666669, 112, 4205, 1013.0, 4148.6, 4205.0, 4205.0, 0.07767875175424514, 0.015808839712485045, 0.052053866654065445], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/34894d50-f6e9-4d81-9e2c-5944de9a87e3", 3, 0, 0.0, 682.6666666666667, 359, 1278, 411.0, 1278.0, 1278.0, 1278.0, 0.024132827080249695, 0.028524184612105027, 0.015475803824248666], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 22, 0, 0.0, 145.72727272727272, 101, 332, 108.5, 316.7, 329.74999999999994, 332.0, 0.10913997698138668, 0.044105573084097315, 0.06141061559907926], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 22, 0, 0.0, 118.9090909090909, 102, 331, 109.5, 116.89999999999999, 299.19999999999953, 331.0, 0.10913564568616556, 0.0811056898116914, 0.05478097840106357], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 22, 0, 0.0, 220.86363636363635, 100, 851, 110.5, 665.3999999999996, 842.5999999999999, 851.0, 0.10913402153908734, 2.943925110498197, 0.06341283478101267], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 22, 0, 0.0, 247.72727272727272, 101, 987, 111.5, 677.5999999999997, 961.6499999999996, 987.0, 0.10913564568616556, 8.954054590766132, 0.06330720072029526], "isController": false}, {"data": ["goToProfile", 15, 3, 20.0, 326.06666666666666, 105, 854, 270.0, 669.8000000000001, 854.0, 854.0, 0.07862294532036229, 0.13369483781396763, 0.05081314962208571], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/848e112c-3dc0-4887-b7db-abe7cbb99f96", 3, 0, 0.0, 1304.6666666666667, 202, 3460, 252.0, 3460.0, 3460.0, 3460.0, 0.06638049298579457, 0.03003544441740054, 0.042568219785812274], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/27af767d-5f9f-422d-92f9-623a5ff24957", 1, 0, 0.0, 371.0, 371, 371, 371.0, 371.0, 371.0, 371.0, 2.6954177897574128, 0.8607437668463612, 1.6083010444743935], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 18, 0, 0.0, 108.83333333333334, 102, 119, 108.5, 115.4, 119.0, 119.0, 0.09363588126970256, 0.0695868219201598, 0.047000823215456164], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=851e97db-829a-4396-9156-d2ca053a4a1e", 1, 0, 0.0, 1432.0, 1432, 1432, 1432.0, 1432.0, 1432.0, 1432.0, 0.6983240223463687, 0.12616205481843576, 0.48146167946927376], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 18, 0, 0.0, 107.27777777777779, 101, 114, 108.0, 111.30000000000001, 114.0, 114.0, 0.09364270107168869, 0.02505673837269795, 0.05340560295494746], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 4, 0, 0.0, 777.5, 641, 889, 790.0, 889.0, 889.0, 889.0, 0.0340014620628687, 9.997558801278455, 0.01939145883272981], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 4, 0, 0.0, 904.25, 761, 1198, 829.0, 1198.0, 1198.0, 1198.0, 0.03389256058295204, 30.4965855893069, 0.01929625275377055], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 4, 0, 0.0, 269.5, 109, 331, 319.0, 331.0, 331.0, 331.0, 0.0341497980893188, 0.0604291349002399, 0.01890911671547242], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/794d3733-5d36-46cb-a62a-669ae39318e4", 3, 0, 0.0, 505.3333333333333, 207, 854, 455.0, 854.0, 854.0, 854.0, 0.08816009873931059, 0.039890148843633365, 0.05653495915248758], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d1c9e12e-0636-4106-922f-9294081a6287", 1, 0, 0.0, 340.0, 340, 340, 340.0, 340.0, 340.0, 340.0, 2.941176470588235, 0.9392233455882353, 1.7549402573529411], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 11, 0, 0.0, 130.0, 102, 320, 112.0, 280.8000000000001, 320.0, 320.0, 0.052804646808919185, 0.03924251584139404, 0.026505457480258263], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0610dccf-5c8f-4229-82d8-d1593a844b0e", 3, 0, 0.0, 512.3333333333333, 200, 1111, 226.0, 1111.0, 1111.0, 1111.0, 0.02043151356652501, 0.02816649087051869, 0.013102240145199957], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 11, 0, 0.0, 164.0909090909091, 100, 329, 111.0, 325.8, 329.0, 329.0, 0.052750709736821916, 0.02852022570110489, 0.02927889180349881], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 11, 0, 0.0, 286.81818181818176, 102, 1123, 110.0, 1070.0000000000002, 1123.0, 1123.0, 0.05261722879406095, 8.619798891570243, 0.030111031321601287], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 11, 0, 0.0, 305.45454545454544, 101, 905, 111.0, 895.6, 905.0, 905.0, 0.052605402096564384, 2.8239162689379445, 0.030155635772151655], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 4, 0, 0.0, 165.5, 109, 333, 110.0, 333.0, 333.0, 333.0, 0.03420820825957188, 0.025422311021029497, 0.019208710692630696], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 14, 0, 0.0, 695.8571428571428, 106, 1204, 806.0, 1132.5, 1204.0, 1204.0, 0.06528054313411888, 41.961846801136815, 0.03437064310660779], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 18, 0, 0.0, 108.44444444444446, 101, 127, 109.0, 112.60000000000002, 127.0, 127.0, 0.09364318823841557, 0.025239765579885443, 0.05505195246047477], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 14, 0, 0.0, 658.8571428571429, 99, 1022, 799.0, 999.5, 1022.0, 1022.0, 0.06528206515150102, 13.715809246971379, 0.034435196475701084], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 18, 0, 0.0, 132.72222222222226, 100, 351, 107.5, 333.0, 351.0, 351.0, 0.09364318823841557, 0.025239765579885443, 0.05514340088648885], "isController": false}, {"data": ["deleteBooks", 14, 3, 21.428571428571427, 825.4285714285716, 112, 1921, 880.5, 1707.0, 1921.0, 1921.0, 0.07744947804583902, 0.015888596186719627, 0.052214648808107854], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 11, 0, 0.0, 462.4545454545454, 219, 1226, 227.0, 1186.6000000000001, 1226.0, 1226.0, 0.052576235541535225, 11.50293258143342, 0.11579934548561323], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/851e97db-829a-4396-9156-d2ca053a4a1e", 3, 0, 0.0, 993.0, 220, 1700, 1059.0, 1700.0, 1700.0, 1700.0, 0.04413971691728217, 0.028377584932171972, 0.028305742945001915], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3d32e027-fa57-4ec3-8b67-a91405ad45aa", 1, 0, 0.0, 206.0, 206, 206, 206.0, 206.0, 206.0, 206.0, 4.854368932038835, 1.5501744538834952, 2.896503337378641], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 572.2857142857143, 117, 1990, 412.0, 1311.0000000000002, 1927.099999999999, 1990.0, 0.09236209459637765, 0.056734138184689004, 0.041761376755979344], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 14, 0, 0.0, 138.57142857142858, 101, 345, 109.5, 322.5, 345.0, 345.0, 0.06527810805391972, 0.04851234397366494, 0.032766550331752665], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 14, 0, 0.0, 198.57142857142858, 103, 334, 112.5, 331.5, 334.0, 334.0, 0.06528115193255524, 0.08750297262388265, 0.03331451642986706], "isController": false}, {"data": ["login", 21, 0, 0.0, 3281.666666666667, 1385, 9879, 2261.0, 8064.8, 9697.999999999998, 9879.0, 0.0956981407218374, 21.9403385464136, 0.17461439488014946], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/b9b11e79-380c-45ef-b8f0-13bb2c8967db", 3, 0, 0.0, 1022.3333333333333, 270, 2366, 431.0, 2366.0, 2366.0, 2366.0, 0.027911910012002123, 0.022687512792958758, 0.017899239167852923], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=848e112c-3dc0-4887-b7db-abe7cbb99f96", 1, 0, 0.0, 333.0, 333, 333, 333.0, 333.0, 333.0, 333.0, 3.003003003003003, 0.5425347222222222, 2.070429804804805], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 18, 0, 0.0, 229.05555555555554, 105, 807, 114.0, 754.8000000000001, 807.0, 807.0, 0.09439156768662, 0.07641661094942186, 0.033553252576103205], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/350025d9-f3c5-476c-9d0a-78090637e3a0", 2, 0, 0.0, 265.0, 214, 316, 265.0, 316.0, 316.0, 316.0, 0.06157066773389157, 0.03785032747898901, 0.038271220715451165], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3c66b011-8d5b-4270-aa71-41b8b9f287c4", 3, 0, 0.0, 774.3333333333333, 235, 1774, 314.0, 1774.0, 1774.0, 1774.0, 0.023226285962032765, 0.02329433172168716, 0.014894460724350439], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 14, 0, 0.0, 893.2142857142858, 216, 1318, 1013.0, 1244.0, 1318.0, 1318.0, 0.06524586038317962, 55.783699632525995, 0.13481535130235398], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f812c3c3-dca6-452f-ae86-0e03980b607f", 3, 0, 0.0, 440.3333333333333, 212, 655, 454.0, 655.0, 655.0, 655.0, 0.02063940888732947, 0.024395082574835057, 0.013235558433606461], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 22, 0, 0.0, 400.09090909090907, 206, 1098, 414.0, 877.6999999999998, 1076.6999999999998, 1098.0, 0.10907504363001745, 12.01655663101896, 0.2427752502528558], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 6, 60.0, 505.7, 105, 1309, 111.0, 1300.4, 1309.0, 1309.0, 0.06155588658943455, 29.466778865094117, 0.07999259598101616], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/656fa287-9c49-4318-993d-fddb69fbca57", 3, 0, 0.0, 557.3333333333334, 346, 889, 437.0, 889.0, 889.0, 889.0, 0.02035568160999871, 0.02405972653838064, 0.013053610928286935], "isController": false}, {"data": ["register", 22, 4, 18.181818181818183, 919.4545454545456, 276, 2358, 854.5, 1702.4999999999993, 2299.9499999999994, 2358.0, 0.09462853996765425, 0.030075477013867383, 0.042693735805719], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=34894d50-f6e9-4d81-9e2c-5944de9a87e3", 1, 0, 0.0, 1493.0, 1493, 1493, 1493.0, 1493.0, 1493.0, 1493.0, 0.6697923643670461, 0.1210074095780308, 0.4617904387139986], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f812c3c3-dca6-452f-ae86-0e03980b607f", 1, 0, 0.0, 531.0, 531, 531, 531.0, 531.0, 531.0, 531.0, 1.8832391713747645, 0.34023363935969864, 1.298405131826742], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 18, 0, 0.0, 244.5, 206, 471, 219.5, 437.70000000000005, 471.0, 471.0, 0.09358622410781132, 0.14504036880771148, 0.21047761144559518], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 13, 0, 0.0, 124.0, 104, 245, 112.0, 202.59999999999997, 245.0, 245.0, 0.07576464005967923, 0.05882118051508299, 0.0269319618962141], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=656fa287-9c49-4318-993d-fddb69fbca57", 1, 0, 0.0, 1921.0, 1921, 1921, 1921.0, 1921.0, 1921.0, 1921.0, 0.5205622071837585, 0.09404688313378448, 0.3589032404997397], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 16, 0, 0.0, 353.5, 217, 1019, 223.5, 624.2000000000004, 1019.0, 1019.0, 0.07876457760033868, 6.003803967580992, 0.17588384009313912], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 10, 0, 0.0, 131.5, 102, 337, 109.5, 314.70000000000005, 337.0, 337.0, 0.04889067068222042, 0.03633378944254857, 0.02454082493228642], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 10, 0, 0.0, 133.6, 100, 323, 107.5, 307.30000000000007, 323.0, 323.0, 0.04889306109676914, 0.013082713613783933, 0.027884323906751156], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 10, 0, 0.0, 154.4, 99, 328, 110.0, 326.6, 328.0, 328.0, 0.048893300151080295, 0.013178272306345861, 0.028743912784131194], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 10, 0, 0.0, 107.9, 102, 111, 109.5, 111.0, 111.0, 111.0, 0.04889186586027683, 0.01317788572015274, 0.028790815540768483], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 3, 3, 100.0, 113.33333333333333, 112, 115, 113.0, 115.0, 115.0, 115.0, 0.15015766554882629, 0.04428478026928275, 0.09282207255117875], "isController": false}, {"data": ["https://demoqa.com/books", 58, 0, 0.0, 1104.3620689655177, 805, 3871, 958.0, 1464.2000000000003, 1595.2999999999993, 3871.0, 0.25942657780560896, 310.36437832669856, 0.5122661526591225], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 4, 18.181818181818183, 919.4545454545456, 276, 2358, 854.5, 1702.4999999999993, 2299.9499999999994, 2358.0, 0.09303190994511118, 0.02956802535542418, 0.041973381244766954], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 12, 0, 0.0, 133.58333333333334, 100, 424, 108.5, 330.70000000000033, 424.0, 424.0, 0.08890403550234484, 0.023962415818991382, 0.052352669343665954], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 12, 0, 0.0, 122.75, 101, 305, 107.5, 247.1000000000002, 305.0, 305.0, 0.0888987665296144, 0.02396099566618513, 0.052262751416824085], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=0610dccf-5c8f-4229-82d8-d1593a844b0e", 1, 0, 0.0, 1176.0, 1176, 1176, 1176.0, 1176.0, 1176.0, 1176.0, 0.8503401360544217, 0.15362590348639457, 0.5862696641156463], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 13, 0, 0.0, 121.92307692307692, 101, 322, 105.0, 237.99999999999994, 322.0, 322.0, 0.07684077999302522, 0.020710991482495077, 0.04517397417558709], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 13, 0, 0.0, 121.61538461538461, 100, 311, 108.0, 231.79999999999993, 311.0, 311.0, 0.07684214259537292, 0.020711358746409107, 0.0452498163916112], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 13, 0, 0.0, 108.61538461538463, 100, 115, 110.0, 114.6, 115.0, 115.0, 0.07683623833419034, 0.05710193102765514, 0.03856818994509164], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 12, 0, 0.0, 107.41666666666669, 101, 113, 108.0, 112.7, 113.0, 113.0, 0.08889613227744483, 0.023786660394550668, 0.05069857543948025], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 13, 0, 0.0, 124.9230769230769, 100, 328, 109.0, 241.99999999999991, 328.0, 328.0, 0.07683941743900133, 0.020560547244420278, 0.043822480258180446], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 12, 0, 0.0, 127.08333333333333, 103, 326, 109.5, 262.7000000000002, 326.0, 326.0, 0.08890140093790978, 0.06606832628295835, 0.04462433601766175], "isController": false}, {"data": ["deleteAccount", 14, 3, 21.428571428571427, 1098.8571428571431, 107, 3460, 1000.0, 2810.0, 3460.0, 3460.0, 0.0780157257412887, 0.015547637307677305, 0.053086174986486566], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 12, 0, 0.0, 154.16666666666666, 104, 329, 113.5, 324.5, 329.0, 329.0, 0.08594757198109153, 0.06765013966480447, 0.030551675977653632], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 2098.952380952381, 832, 7539, 1167.0, 5917.600000000002, 7432.499999999998, 7539.0, 0.09439347696124922, 0.04885599881783407, 0.043417312156980845], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 12, 0, 0.0, 263.74999999999994, 208, 751, 221.5, 594.1000000000006, 751.0, 751.0, 0.08882769647576115, 0.13766558037796187, 0.19977557127312298], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c24b57b3-e862-454e-a9ee-f00fcad1666d", 3, 0, 0.0, 1014.0, 335, 2160, 547.0, 2160.0, 2160.0, 2160.0, 0.0379516243295213, 0.02439923764674628, 0.024337467424855784], "isController": false}, {"data": ["addBook", 58, 14, 24.137931034482758, 1525.1379310344826, 550, 5007, 1196.0, 3099.0, 3846.449999999999, 5007.0, 0.2783470027306801, 87.19708205057758, 1.0109622002970635], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=94d388e1-e0b6-43f7-825c-5afcec4d62fa", 1, 0, 0.0, 1163.0, 1163, 1163, 1163.0, 1163.0, 1163.0, 1163.0, 0.8598452278589854, 0.15534313198624247, 0.5928229793637145], "isController": false}, {"data": ["https://demoqa.com/books-0", 58, 0, 0.0, 255.03448275862075, 102, 2791, 114.0, 435.4, 455.44999999999953, 2791.0, 0.2602811035918792, 0.1934315623373243, 0.12581947878709004], "isController": false}, {"data": ["https://demoqa.com/books-3", 58, 0, 0.0, 673.0517241379313, 486, 1132, 610.5, 894.1, 1004.8999999999997, 1132.0, 0.2603208229728638, 76.54296541884723, 0.13092307014748522], "isController": false}, {"data": ["https://demoqa.com/books-1", 58, 0, 0.0, 167.2586206896552, 100, 440, 111.5, 330.2, 338.05, 440.0, 0.26090398733266157, 0.4616777588347488, 0.12688494696451705], "isController": false}, {"data": ["https://demoqa.com/books-2", 58, 0, 0.0, 832.9655172413795, 686, 1212, 766.0, 1025.0, 1127.9499999999998, 1212.0, 0.2601666861044076, 234.09844148099887, 0.13059148111100147], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 16, 0, 0.0, 151.1875, 103, 379, 112.5, 350.3, 379.0, 379.0, 0.0793359580312782, 0.05926953895891389, 0.028201453831430922], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 174, 14, 8.045977011494253, 347.6896551724138, 101, 3927, 114.0, 718.0, 1609.5, 3472.5, 0.7389915737972276, 1.6209114242682285, 0.35264434358224045], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 10, 0, 0.0, 297.1000000000001, 110, 1485, 114.0, 1392.6000000000004, 1485.0, 1485.0, 0.04804804804804805, 0.03720908408408408, 0.01707957957957958], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 22, 0, 0.0, 152.45454545454544, 103, 596, 112.0, 327.09999999999997, 556.2499999999994, 596.0, 0.10788861971223163, 0.08755414353600048, 0.03835103278833234], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=794d3733-5d36-46cb-a62a-669ae39318e4", 1, 0, 0.0, 215.0, 215, 215, 215.0, 215.0, 215.0, 215.0, 4.651162790697675, 0.8402979651162791, 3.2067587209302326], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/42cf0f5f-1663-4945-9b7f-8f59496d0b50", 1, 0, 0.0, 488.0, 488, 488, 488.0, 488.0, 488.0, 488.0, 2.0491803278688527, 0.6543769211065574, 1.2227042776639345], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9a0d6b9c-cc17-438d-becf-469b1b3a102b", 1, 0, 0.0, 659.0, 659, 659, 659.0, 659.0, 659.0, 659.0, 1.5174506828528074, 0.4845765364188164, 0.9054319992412746], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 10, 0, 0.0, 290.59999999999997, 211, 661, 223.0, 638.2, 661.0, 661.0, 0.04886439154059653, 0.07573026306145186, 0.10989716183397835], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 13, 0, 0.0, 252.15384615384616, 210, 430, 222.0, 426.8, 430.0, 430.0, 0.0767867690490254, 0.11900449461015947, 0.1726952432811577], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c24b57b3-e862-454e-a9ee-f00fcad1666d", 1, 0, 0.0, 1191.0, 1191, 1191, 1191.0, 1191.0, 1191.0, 1191.0, 0.8396305625524769, 0.15169106842989083, 0.5788859151973131], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 11, 0, 0.0, 178.8181818181818, 105, 682, 112.0, 601.6000000000004, 682.0, 682.0, 0.05379262454215141, 0.04459954905887358, 0.019121597005217886], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 14, 0, 0.0, 121.85714285714286, 104, 222, 113.5, 183.0, 222.0, 222.0, 0.06814011554616735, 0.052901749862502984, 0.024221681698051677], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b9b11e79-380c-45ef-b8f0-13bb2c8967db", 1, 0, 0.0, 755.0, 755, 755, 755.0, 755.0, 755.0, 755.0, 1.3245033112582782, 0.23929014900662252, 0.9131829470198676], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 16, 0, 0.0, 111.25000000000001, 101, 144, 110.0, 122.30000000000003, 144.0, 144.0, 0.07880725223738715, 0.05856671772719885, 0.039557546533219724], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3c66b011-8d5b-4270-aa71-41b8b9f287c4", 1, 0, 0.0, 1006.0, 1006, 1006, 1006.0, 1006.0, 1006.0, 1006.0, 0.9940357852882703, 0.17958654324055665, 0.6853410785288271], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 16, 0, 0.0, 145.87500000000003, 100, 332, 108.5, 317.3, 332.0, 332.0, 0.07880919309237423, 0.02848559823565919, 0.04453219663386234], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 16, 0, 0.0, 209.5625, 103, 909, 109.5, 503.0000000000004, 909.0, 909.0, 0.07881113404296193, 4.4520642436963405, 0.045909024859987095], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 16, 0, 0.0, 203.74999999999997, 101, 782, 108.0, 477.50000000000034, 782.0, 782.0, 0.07880880491372898, 1.4681891799205016, 0.04598462982026667], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 4, 13.333333333333334, 0.3032600454890068], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 3, 10.0, 0.22744503411675512], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 3, 10.0, 0.22744503411675512], "isController": false}, {"data": ["401/Unauthorized", 20, 66.66666666666667, 1.5163002274450341], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1319, 30, "401/Unauthorized", 20, "406/Not Acceptable", 4, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 3, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 6, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 3, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 3, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 4, "406/Not Acceptable", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 174, 14, "401/Unauthorized", 14, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
