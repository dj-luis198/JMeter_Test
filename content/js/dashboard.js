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

    var data = {"OkPercent": 98.6322188449848, "KoPercent": 1.3677811550151975};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8275523560209425, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.4827586206896552, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6d5b16f6-0bd5-406f-b6b7-e3e3b9757a37"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/36c990ed-8c5c-464e-b295-8008d52a1ff4"], "isController": false}, {"data": [0.5769230769230769, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.5769230769230769, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8076923076923077, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5e70ef80-829f-4faf-b5ff-4387e379fa6b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ec2ef94b-b733-4f6e-b0b7-caa0cf5b8ab2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.8157894736842105, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.6923076923076923, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8409090909090909, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/0c2c86bc-0d6b-41f6-a62d-14a2ad9953c6"], "isController": false}, {"data": [0.045454545454545456, 500, 1500, "login"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f7f3f005-2206-406e-84e5-4d2e82d4996a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=48d4e7bb-4cbc-4821-b909-810849af5293"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/b699d437-15fa-4228-83c0-7b37e095c50f"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=fea1c7ae-d545-4b58-8b63-98f19df4b599"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/09cc57db-f438-4b91-8788-52682e101fd5"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.25, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/16214f8c-fb38-413b-9123-3737f5efd31e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=727d8740-e1e6-408e-bb46-4060be6a8f8f"], "isController": false}, {"data": [0.45454545454545453, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=09cc57db-f438-4b91-8788-52682e101fd5"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9a82e909-e737-49d3-b6bf-99970a43fd69"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.45454545454545453, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.6538461538461539, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.4318181818181818, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/3033b18a-a818-4c15-a6b8-8be999c4ef6b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/6d5b16f6-0bd5-406f-b6b7-e3e3b9757a37"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ec2ef94b-b733-4f6e-b0b7-caa0cf5b8ab2"], "isController": false}, {"data": [0.41379310344827586, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/5c94c081-7560-43e1-96c7-aca7e3323317"], "isController": false}, {"data": [0.7931034482758621, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=36c990ed-8c5c-464e-b295-8008d52a1ff4"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9511494252873564, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/5e70ef80-829f-4faf-b5ff-4387e379fa6b"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3033b18a-a818-4c15-a6b8-8be999c4ef6b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/cc91bb2f-213c-45cb-a0af-42176b4b6462"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/48d4e7bb-4cbc-4821-b909-810849af5293"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/a79c34d5-abd8-43c9-b0e5-0fcf99864864"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b699d437-15fa-4228-83c0-7b37e095c50f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f7f3f005-2206-406e-84e5-4d2e82d4996a"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/727d8740-e1e6-408e-bb46-4060be6a8f8f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6bf0777b-b6aa-47be-97de-f3edab24190b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/fea1c7ae-d545-4b58-8b63-98f19df4b599"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1316, 18, 1.3677811550151975, 275.07294832826756, 77, 1695, 87.0, 728.4999999999998, 878.1499999999999, 1231.239999999998, 5.147884321249888, 714.6738173752831, 3.7627141569752656], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 58, 0, 0.0, 1217.3103448275863, 971, 1540, 1189.5, 1446.8, 1488.85, 1540.0, 0.2539971709970265, 305.6432353478119, 1.2489021054394809], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6d5b16f6-0bd5-406f-b6b7-e3e3b9757a37", 1, 0, 0.0, 236.0, 236, 236, 236.0, 236.0, 236.0, 236.0, 4.237288135593221, 0.7655256885593221, 2.9214115466101696], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/36c990ed-8c5c-464e-b295-8008d52a1ff4", 3, 0, 0.0, 398.3333333333333, 177, 550, 468.0, 550.0, 550.0, 550.0, 0.07129616426636247, 0.03225965765958458, 0.045720522006749365], "isController": false}, {"data": ["deleteBook", 13, 2, 15.384615384615385, 511.3076923076924, 81, 1085, 501.0, 948.9999999999999, 1085.0, 1085.0, 0.06700789146783363, 0.013283790984345926, 0.045051128954109905], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 2, 15.384615384615385, 511.3076923076924, 81, 1085, 501.0, 948.9999999999999, 1085.0, 1085.0, 0.06610091066716157, 0.013103989126400194, 0.04444134243322537], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 17, 0, 0.0, 107.94117647058823, 77, 241, 81.0, 240.2, 241.0, 241.0, 0.09460158819372179, 0.033671383297811365, 0.05348511207505802], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 17, 0, 0.0, 82.6470588235294, 78, 99, 82.0, 86.19999999999999, 99.0, 99.0, 0.09459842966606755, 0.07030215329675528, 0.04748397739097531], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 17, 0, 0.0, 144.99999999999997, 78, 703, 81.0, 334.99999999999966, 703.0, 703.0, 0.09460000890353025, 1.660206245409117, 0.05522862422372345], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 17, 0, 0.0, 136.70588235294116, 78, 558, 81.0, 304.39999999999975, 558.0, 558.0, 0.09460000890353025, 5.0311304022865375, 0.0551362414025286], "isController": false}, {"data": ["goToProfile", 13, 2, 15.384615384615385, 233.0, 80, 529, 216.0, 461.79999999999995, 529.0, 529.0, 0.06749705349401093, 0.14668135971516244, 0.04362564965913988], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 14, 0, 0.0, 81.0, 77, 87, 81.0, 84.5, 87.0, 87.0, 0.13696619869882112, 0.10178835665019811, 0.06875061145624418], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5e70ef80-829f-4faf-b5ff-4387e379fa6b", 1, 0, 0.0, 538.0, 538, 538, 538.0, 538.0, 538.0, 538.0, 1.858736059479554, 0.3358068076208178, 1.2815113847583641], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 14, 0, 0.0, 91.78571428571429, 79, 231, 81.0, 159.5, 231.0, 231.0, 0.1369688787140579, 0.051344221136254684, 0.07729340323637894], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 4, 0, 0.0, 511.25, 395, 631, 509.5, 631.0, 631.0, 631.0, 0.02301535699695622, 6.767279138880418, 0.013125945787326595], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 4, 0, 0.0, 750.5, 702, 789, 755.5, 789.0, 789.0, 789.0, 0.022973454173702286, 20.671554448522233, 0.01307961306959808], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 4, 0, 0.0, 121.75, 80, 243, 82.0, 243.0, 243.0, 243.0, 0.0230454571642565, 0.04077965662268825, 0.012760521691536556], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ec2ef94b-b733-4f6e-b0b7-caa0cf5b8ab2", 3, 0, 0.0, 281.0, 196, 431, 216.0, 431.0, 431.0, 431.0, 0.0299961005069341, 0.02500651477807885, 0.01923578059852219], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 13, 0, 0.0, 118.61538461538461, 78, 248, 82.0, 246.4, 248.0, 248.0, 0.060848319182198594, 0.04522028407973939, 0.03054300396450203], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 13, 0, 0.0, 117.07692307692307, 77, 243, 81.0, 241.8, 243.0, 243.0, 0.060849458439819884, 0.023312217401072824, 0.034310098786755415], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 13, 0, 0.0, 191.53846153846155, 79, 881, 83.0, 626.9999999999998, 881.0, 881.0, 0.06084974326089093, 4.226885910534495, 0.03537074168815911], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 13, 0, 0.0, 167.23076923076923, 80, 719, 82.0, 528.1999999999998, 719.0, 719.0, 0.060850028084628346, 1.3914415751965925, 0.03543033110606628], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 4, 0, 0.0, 122.0, 81, 243, 82.0, 243.0, 243.0, 243.0, 0.023066720489014474, 0.017142357707167984, 0.012952504180843089], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 19, 0, 0.0, 448.2631578947368, 79, 920, 716.0, 851.0, 920.0, 920.0, 0.0924925275773773, 43.81440819082182, 0.05019202848283047], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 14, 0, 0.0, 166.35714285714286, 77, 797, 81.5, 521.5, 797.0, 797.0, 0.13674545809728464, 8.823067631007033, 0.07955197548349287], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 19, 0, 0.0, 363.05263157894746, 79, 802, 400.0, 686.0, 802.0, 802.0, 0.0924925275773773, 14.325426743484146, 0.05028235321679275], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 14, 0, 0.0, 161.6428571428571, 77, 722, 80.5, 489.0, 722.0, 722.0, 0.13674545809728464, 2.9062034516018755, 0.07968551596991601], "isController": false}, {"data": ["deleteBooks", 13, 2, 15.384615384615385, 504.0, 84, 1208, 479.0, 1118.3999999999999, 1208.0, 1208.0, 0.06624980252462709, 0.013133505773925096, 0.044949535486961525], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 13, 0, 0.0, 324.923076923077, 163, 962, 169.0, 773.5999999999999, 962.0, 962.0, 0.06082525839037651, 5.684566350999172, 0.13560029997379835], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 505.86363636363643, 99, 1398, 399.0, 1159.2, 1364.2499999999995, 1398.0, 0.09059724172579509, 0.05565006352102062, 0.04096340128812805], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 19, 0, 0.0, 82.94736842105263, 79, 94, 82.0, 91.0, 94.0, 94.0, 0.09248622442025739, 0.0687324382654452, 0.046423749367199514], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 19, 0, 0.0, 105.36842105263159, 78, 246, 80.0, 238.0, 246.0, 246.0, 0.0924925275773773, 0.0978644722814499, 0.0486612619388381], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0c2c86bc-0d6b-41f6-a62d-14a2ad9953c6", 1, 0, 0.0, 239.0, 239, 239, 239.0, 239.0, 239.0, 239.0, 4.184100418410042, 1.3361336297071131, 2.496567730125523], "isController": false}, {"data": ["login", 22, 0, 0.0, 2082.5, 1415, 3877, 1895.0, 2866.2, 3739.149999999998, 3877.0, 0.09319111803925888, 20.40054839795996, 0.1687020674661335], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/f7f3f005-2206-406e-84e5-4d2e82d4996a", 3, 0, 0.0, 365.66666666666663, 175, 711, 211.0, 711.0, 711.0, 711.0, 0.023159048626282434, 0.023226897401554748, 0.014851343031828255], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 14, 0, 0.0, 94.85714285714286, 81, 245, 83.0, 165.5, 245.0, 245.0, 0.13530099639519488, 0.1095356699332193, 0.04809527606235443], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=48d4e7bb-4cbc-4821-b909-810849af5293", 1, 0, 0.0, 1208.0, 1208, 1208, 1208.0, 1208.0, 1208.0, 1208.0, 0.8278145695364238, 0.14955634312913907, 0.5707393418874173], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b699d437-15fa-4228-83c0-7b37e095c50f", 3, 0, 0.0, 507.33333333333337, 257, 904, 361.0, 904.0, 904.0, 904.0, 0.017259332984311267, 0.023793383850442128, 0.011067996737986066], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 19, 0, 0.0, 545.7894736842105, 163, 1003, 804.0, 934.0, 1003.0, 1003.0, 0.0924493231736393, 58.279200871395695, 0.19547120720569489], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=fea1c7ae-d545-4b58-8b63-98f19df4b599", 1, 0, 0.0, 406.0, 406, 406, 406.0, 406.0, 406.0, 406.0, 2.4630541871921183, 0.4449853756157635, 1.6981604064039408], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/09cc57db-f438-4b91-8788-52682e101fd5", 3, 0, 0.0, 429.6666666666667, 264, 587, 438.0, 587.0, 587.0, 587.0, 0.017074947636827247, 0.023539193763659958, 0.010949754832210182], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 17, 0, 0.0, 248.11764705882354, 159, 785, 165.0, 428.99999999999966, 785.0, 785.0, 0.09455581017643001, 6.792135911462388, 0.21123511615068857], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 8, 4, 50.0, 476.875, 80, 1032, 433.0, 1032.0, 1032.0, 1032.0, 0.04583135208217561, 27.421247056767857, 0.066856037278076], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/16214f8c-fb38-413b-9123-3737f5efd31e", 1, 0, 0.0, 528.0, 528, 528, 528.0, 528.0, 528.0, 528.0, 1.893939393939394, 0.6048029119318181, 1.130075165719697], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=727d8740-e1e6-408e-bb46-4060be6a8f8f", 1, 0, 0.0, 493.0, 493, 493, 493.0, 493.0, 493.0, 493.0, 2.028397565922921, 0.3664585446247465, 1.3984850405679514], "isController": false}, {"data": ["register", 22, 4, 18.181818181818183, 774.7727272727273, 299, 1471, 801.5, 1159.8, 1428.0999999999995, 1471.0, 0.09515612091747801, 0.03024315632853083, 0.042931765492065274], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 20, 0, 0.0, 92.09999999999998, 81, 247, 83.5, 95.10000000000002, 239.4499999999999, 247.0, 0.09678574539541816, 0.07514127694273187, 0.03440430793352755], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 14, 0, 0.0, 283.64285714285717, 160, 878, 238.5, 611.0, 878.0, 878.0, 0.13663602115906384, 11.87264661228065, 0.304800499209463], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 18, 0, 0.0, 276.0, 161, 874, 245.0, 389.80000000000075, 874.0, 874.0, 0.10924650259460443, 7.420837774633569, 0.24414507025157045], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=09cc57db-f438-4b91-8788-52682e101fd5", 1, 0, 0.0, 479.0, 479, 479, 479.0, 479.0, 479.0, 479.0, 2.08768267223382, 0.37716923277661796, 1.4393593423799582], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 8, 0, 0.0, 105.875, 80, 241, 82.0, 241.0, 241.0, 241.0, 0.03925937194819726, 0.029176154348220816, 0.019706364434934953], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 8, 0, 0.0, 80.875, 80, 83, 81.0, 83.0, 83.0, 83.0, 0.03926399638771234, 0.010506186533430838, 0.02239274793986719], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 8, 0, 0.0, 120.5, 78, 244, 81.0, 244.0, 244.0, 244.0, 0.0392329949487519, 0.010574518169780786, 0.023064709921043598], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 8, 0, 0.0, 100.5, 78, 240, 81.0, 240.0, 240.0, 240.0, 0.03926399638771234, 0.01058287402637559, 0.02312127912284232], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 85.0, 84, 86, 85.0, 86.0, 86.0, 86.0, 0.019571003601064663, 0.005771917077657743, 0.012098091093236263], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9a82e909-e737-49d3-b6bf-99970a43fd69", 1, 0, 0.0, 286.0, 286, 286, 286.0, 286.0, 286.0, 286.0, 3.4965034965034967, 1.116559222027972, 2.0862926136363638], "isController": false}, {"data": ["https://demoqa.com/books", 58, 0, 0.0, 804.6034482758622, 624, 1204, 721.0, 1116.1, 1144.85, 1204.0, 0.25193402803417614, 301.40068396830844, 0.4974712936377971], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 4, 18.181818181818183, 774.7727272727273, 299, 1471, 801.5, 1159.8, 1428.0999999999995, 1471.0, 0.09399941891268308, 0.02987552554220574, 0.042409894079745686], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 7, 0, 0.0, 102.28571428571429, 77, 238, 81.0, 238.0, 238.0, 238.0, 0.03714059838809803, 0.010010551909292046, 0.021870879714866318], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 7, 0, 0.0, 103.85714285714286, 78, 241, 82.0, 241.0, 241.0, 241.0, 0.0371398101625132, 0.010010339457864885, 0.021834146208821233], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 20, 0, 0.0, 96.35000000000001, 77, 244, 80.0, 217.4000000000003, 243.35, 244.0, 0.09642504158329918, 0.025989561989248608, 0.05668737796205675], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 20, 0, 0.0, 128.6, 78, 245, 81.5, 242.60000000000002, 244.9, 245.0, 0.0964259713711291, 0.02598981259612464, 0.05678209056327231], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 20, 0, 0.0, 82.5, 79, 96, 82.0, 84.9, 95.44999999999999, 96.0, 0.09643155047468431, 0.07166446280394019, 0.04840411810936302], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 7, 0, 0.0, 103.57142857142857, 79, 240, 81.0, 240.0, 240.0, 240.0, 0.03713961311134456, 0.009937748039558993, 0.021181185602563695], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 20, 0, 0.0, 105.39999999999998, 79, 247, 81.0, 244.5, 246.9, 247.0, 0.09642829591915451, 0.025802102618992517, 0.05499426251639281], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 7, 0, 0.0, 111.28571428571429, 80, 242, 84.0, 242.0, 242.0, 242.0, 0.03713921901528013, 0.027600532881472836, 0.01864214704477929], "isController": false}, {"data": ["deleteAccount", 13, 2, 15.384615384615385, 592.0769230769232, 80, 1363, 468.0, 1342.6, 1363.0, 1363.0, 0.06694508957767947, 0.012989721032087297, 0.04555705878036346], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 7, 0, 0.0, 106.42857142857143, 82, 245, 83.0, 245.0, 245.0, 245.0, 0.039560762505439606, 0.03113864705018, 0.014062614796855484], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 1105.3181818181818, 741, 1695, 1077.0, 1591.5, 1684.1999999999998, 1695.0, 0.09219216199000972, 0.0477166463424855, 0.042404793259076735], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3033b18a-a818-4c15-a6b8-8be999c4ef6b", 3, 0, 0.0, 547.0, 237, 963, 441.0, 963.0, 963.0, 963.0, 0.022502081442533434, 0.026596698475859017, 0.014430045716728797], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 7, 0, 0.0, 238.7142857142857, 160, 484, 166.0, 484.0, 484.0, 484.0, 0.0371228714010702, 0.05753320011083829, 0.08349020784830534], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6d5b16f6-0bd5-406f-b6b7-e3e3b9757a37", 3, 0, 0.0, 310.33333333333337, 177, 572, 182.0, 572.0, 572.0, 572.0, 0.07858752030177608, 0.035558806386545815, 0.05039629394352177], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ec2ef94b-b733-4f6e-b0b7-caa0cf5b8ab2", 1, 0, 0.0, 473.0, 473, 473, 473.0, 473.0, 473.0, 473.0, 2.1141649048625792, 0.3819536205073996, 1.457617600422833], "isController": false}, {"data": ["addBook", 58, 6, 10.344827586206897, 853.0172413793103, 415, 2417, 689.0, 1428.1000000000001, 1603.4999999999984, 2417.0, 0.2687188135601073, 78.60355132326642, 0.9789604824081839], "isController": true}, {"data": ["https://demoqa.com/books-0", 58, 0, 0.0, 135.39655172413796, 79, 340, 82.0, 326.0, 329.0, 340.0, 0.25268917923940554, 0.1877895169933473, 0.1221495544174861], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5c94c081-7560-43e1-96c7-aca7e3323317", 1, 0, 0.0, 178.0, 178, 178, 178.0, 178.0, 178.0, 178.0, 5.617977528089887, 1.794022120786517, 3.352133075842697], "isController": false}, {"data": ["https://demoqa.com/books-3", 58, 0, 0.0, 526.3448275862067, 386, 879, 479.5, 699.7, 766.2499999999999, 879.0, 0.2525516424565437, 74.25856838597728, 0.12701571861828126], "isController": false}, {"data": ["https://demoqa.com/books-1", 58, 0, 0.0, 115.75862068965516, 79, 334, 83.0, 241.1, 249.34999999999974, 334.0, 0.25298677053663726, 0.44766799630115894, 0.12303458176488806], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=36c990ed-8c5c-464e-b295-8008d52a1ff4", 1, 0, 0.0, 223.0, 223, 223, 223.0, 223.0, 223.0, 223.0, 4.484304932735426, 0.8101527466367713, 3.0917180493273544], "isController": false}, {"data": ["https://demoqa.com/books-2", 58, 0, 0.0, 658.1206896551723, 541, 935, 631.5, 799.1, 827.5999999999999, 935.0, 0.25231981972183914, 227.03781731664398, 0.1266527220088138], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 18, 0, 0.0, 93.27777777777779, 81, 246, 83.0, 120.0000000000002, 246.0, 246.0, 0.10454661617452314, 0.07810367321631857, 0.03716305496828753], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 174, 6, 3.4482758620689653, 151.5459770114942, 79, 1441, 85.0, 253.5, 390.25, 1105.0, 0.7184412302686723, 1.5384092191183818, 0.34442647409482596], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 8, 0, 0.0, 105.5, 83, 247, 83.5, 247.0, 247.0, 247.0, 0.03943353723758213, 0.030537885770901007, 0.014017390189921774], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 17, 0, 0.0, 93.94117647058822, 82, 241, 84.0, 122.5999999999999, 241.0, 241.0, 0.09690253884651778, 0.0786386814272034, 0.03444582435559812], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 8, 0, 0.0, 228.125, 162, 481, 164.5, 481.0, 481.0, 481.0, 0.03921222637218285, 0.0607712922389201, 0.08818921614759483], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 20, 0, 0.0, 229.35, 162, 331, 166.5, 328.7, 330.9, 331.0, 0.09638740023904074, 0.14938164470640397, 0.21677752221729574], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5e70ef80-829f-4faf-b5ff-4387e379fa6b", 3, 0, 0.0, 297.6666666666667, 187, 489, 217.0, 489.0, 489.0, 489.0, 0.02186620796221519, 0.025845117549089636, 0.014022275288269508], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3033b18a-a818-4c15-a6b8-8be999c4ef6b", 1, 0, 0.0, 844.0, 844, 844, 844.0, 844.0, 844.0, 844.0, 1.1848341232227488, 0.2140569460900474, 0.8168875888625593], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 13, 0, 0.0, 96.53846153846153, 81, 245, 84.0, 182.99999999999994, 245.0, 245.0, 0.058938472768158716, 0.0488659798634441, 0.02095078524180642], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/cc91bb2f-213c-45cb-a0af-42176b4b6462", 1, 0, 0.0, 228.0, 228, 228, 228.0, 228.0, 228.0, 228.0, 4.385964912280701, 1.400596217105263, 2.617016173245614], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 19, 0, 0.0, 101.0, 81, 244, 84.0, 238.0, 244.0, 244.0, 0.09258131319283713, 0.0718770937385796, 0.032909763674016324], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/48d4e7bb-4cbc-4821-b909-810849af5293", 3, 0, 0.0, 970.0, 259, 1363, 1288.0, 1363.0, 1363.0, 1363.0, 0.01666555562962469, 0.022974813831855654, 0.010687221546341354], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a79c34d5-abd8-43c9-b0e5-0fcf99864864", 1, 0, 0.0, 215.0, 215, 215, 215.0, 215.0, 215.0, 215.0, 4.651162790697675, 1.4852834302325582, 2.7752543604651163], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b699d437-15fa-4228-83c0-7b37e095c50f", 1, 0, 0.0, 984.0, 984, 984, 984.0, 984.0, 984.0, 984.0, 1.016260162601626, 0.18360168953252032, 0.7006637449186992], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f7f3f005-2206-406e-84e5-4d2e82d4996a", 1, 0, 0.0, 498.0, 498, 498, 498.0, 498.0, 498.0, 498.0, 2.008032128514056, 0.3627792419678715, 1.3844440261044177], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/727d8740-e1e6-408e-bb46-4060be6a8f8f", 3, 0, 0.0, 379.0, 202, 529, 406.0, 529.0, 529.0, 529.0, 0.022047313534845778, 0.026188361682503988, 0.014138413953009826], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6bf0777b-b6aa-47be-97de-f3edab24190b", 1, 0, 0.0, 249.0, 249, 249, 249.0, 249.0, 249.0, 249.0, 4.016064257028112, 1.2824736445783134, 2.3963039658634537], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 18, 0, 0.0, 81.83333333333334, 79, 84, 82.0, 84.0, 84.0, 84.0, 0.10930023560273007, 0.08122800712273202, 0.05486359482402662], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 18, 0, 0.0, 107.1111111111111, 77, 242, 81.0, 241.1, 242.0, 242.0, 0.10930289045421424, 0.038367496811999025, 0.06182681943769735], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 18, 0, 0.0, 173.94444444444443, 79, 794, 83.5, 305.30000000000075, 794.0, 794.0, 0.10930421792832072, 5.49183126502933, 0.06373707325811584], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fea1c7ae-d545-4b58-8b63-98f19df4b599", 3, 0, 0.0, 633.0, 286, 1312, 301.0, 1312.0, 1312.0, 1312.0, 0.04991680532445923, 0.032091696131447585, 0.032010451331114805], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 18, 0, 0.0, 171.38888888888889, 79, 572, 83.5, 284.00000000000045, 572.0, 572.0, 0.10930421792832072, 1.8133280363800872, 0.06384381565843647], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 4, 22.22222222222222, 0.303951367781155], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 11.11111111111111, 0.1519756838905775], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 11.11111111111111, 0.1519756838905775], "isController": false}, {"data": ["401/Unauthorized", 10, 55.55555555555556, 0.7598784194528876], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1316, 18, "401/Unauthorized", 10, "406/Not Acceptable", 4, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 8, 4, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 4, "406/Not Acceptable", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 174, 6, "401/Unauthorized", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
